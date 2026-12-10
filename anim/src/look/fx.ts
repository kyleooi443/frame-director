import {Color, DepthTexture, FloatType, HalfFloatType, LinearFilter, Matrix4, NearestFilter, NoBlending, PerspectiveCamera, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget, type DirectionalLight, type Scene, type Texture, type WebGLRenderer} from 'three';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

// What happens to a finished 3D picture: corner shade and sunbeams from the depth, lens blur, bloom, then the color grade.

export type Look = {
  /** Point that stays sharp, in meters from the camera, and how fast the rest blurs. */
  focus: number; blur: number;
  bloom: number;
  /** Strength of the dusty air that shows the sunbeams, and its color. */
  haze: number; hazeColor: string;
  exposure: number;
  /** Darkness of the corners of the picture, from 0 to 1. */
  vignette: number;
};

const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const PLACE = `
  uniform sampler2D tDepth; uniform mat4 invProj;
  vec3 eye(vec2 uv) { vec4 p = invProj * vec4(vec3(uv, texture2D(tDepth, uv).x) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
  float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }`;

/** Red: how open a point is to the light around it. Green: sunlight in the air between the point and the camera. */
const AIR = `
  varying vec2 vUv; uniform vec2 size; uniform mat4 invView; uniform mat4 sunMatrix; uniform float hasSun; uniform float tall;
  uniform highp sampler2DShadow sunMap;
  ${PLACE}
  void main() {
    vec3 p = eye(vUv);
    vec3 a = eye(vUv + vec2(1.0 / size.x, 0.0)) - p, b = p - eye(vUv - vec2(1.0 / size.x, 0.0));
    vec3 c = eye(vUv + vec2(0.0, 1.0 / size.y)) - p, d = p - eye(vUv - vec2(0.0, 1.0 / size.y));
    vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d));
    float turn = ign(gl_FragCoord.xy) * 6.2832, sum = 0.0;
    float reach = 0.42;
    float px = reach * tall / max(0.3, -p.z);
    for (int i = 0; i < 14; i++) {
      float r = (float(i) + 0.5) / 14.0, t = turn + float(i) * 2.39996;
      vec2 o = vec2(cos(t) * size.y / size.x, sin(t)) * r * px;
      vec3 v = eye(vUv + o) - p;
      float l = length(v);
      sum += max(0.0, dot(n, v / max(l, 0.001)) - 0.12) * smoothstep(reach * 1.6, reach * 0.3, l);
    }
    float open = clamp(1.0 - sum / 14.0 * 2.3, 0.0, 1.0);
    float beam = 0.0;
    if (hasSun > 0.5) {
      vec3 from = invView[3].xyz;
      vec3 to = (invView * vec4(p, 1.0)).xyz - from;
      float far = min(length(to), 16.0);
      to = normalize(to);
      float jitter = ign(gl_FragCoord.xy + 17.0);
      for (int i = 0; i < 40; i++) {
        vec3 q = from + to * far * (float(i) + jitter) / 40.0;
        vec4 s = sunMatrix * vec4(q, 1.0);
        s.xyz /= s.w;
        if (s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 && s.z < 1.0) beam += texture(sunMap, vec3(s.xy, s.z - 0.0015));
      }
      beam *= far / 40.0;
    }
    gl_FragColor = vec4(open, beam, 0.0, 1.0);
  }`;

const SMOOTH = `
  varying vec2 vUv; uniform sampler2D map; uniform vec2 size; ${PLACE}
  void main() {
    float z = eye(vUv).z; vec2 sum = vec2(0.0); float n = 0.0;
    for (int x = -3; x <= 3; x++) for (int y = -3; y <= 3; y++) {
      vec2 uv = vUv + vec2(float(x), float(y)) / size;
      float w = 1.0 / (1.0 + 24.0 * abs(eye(uv).z - z)) + 0.0001;
      sum += texture2D(map, uv).rg * w; n += w;
    }
    gl_FragColor = vec4(sum / n, 0.0, 1.0);
  }`;

const LENS = `
  varying vec2 vUv; uniform sampler2D map; uniform sampler2D air; uniform vec2 size; uniform float focus; uniform float blur; uniform float haze; uniform vec3 hazeColor; ${PLACE}
  // Diameter of the blur at a distance, as a share of the picture's height.
  float circle(float z) { return clamp(blur * abs(1.0 / focus - 1.0 / max(0.2, z)), 0.0, 0.02); }
  vec3 look(vec2 uv) { vec2 a = texture2D(air, uv).rg; return texture2D(map, uv).rgb * mix(vec3(0.16, 0.1, 0.14), vec3(1.0), a.r) + hazeColor * haze * a.g; }
  void main() {
    float z = -eye(vUv).z, mine = circle(z);
    vec3 sum = look(vUv); float n = 1.0;
    float turn = ign(gl_FragCoord.xy) * 6.2832;
    for (int i = 0; i < 30; i++) {
      float r = sqrt((float(i) + 0.5) / 30.0), t = turn + float(i) * 2.39996;
      vec2 uv = vUv + vec2(cos(t) * size.y / size.x, sin(t)) * r * 0.02;
      float zz = -eye(uv).z, c = circle(zz);
      // A sharp thing in front never bleeds into the blur behind it.
      float w = zz > z ? min(c, mine * 1.5) : c;
      w = smoothstep(r * 0.02 - 0.0016, r * 0.02 + 0.0016, w);
      vec2 at = vUv + (uv - vUv);
      sum += look(at) * w; n += w;
    }
    gl_FragColor = vec4(sum / n, 1.0);
  }`;

const GRADE = `
  varying vec2 vUv; uniform sampler2D map; uniform float exposure; uniform float vignette;
  void main() {
    vec3 c = texture2D(map, vUv).rgb * exposure;
    c = mix(c, vec3(0.8) + 0.2 * (1.0 - exp((vec3(0.8) - c) / 0.2)), step(vec3(0.8), c)); // a soft shoulder instead of hard clipping
    float l = dot(c, vec3(0.3, 0.59, 0.11));
    c = max(vec3(0.0), mix(vec3(l), c, 1.14));
    c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
    vec2 p = (vUv - vec2(0.5, 0.53)) * vec2(1.12, 1.0);
    c *= 1.0 - vignette * smoothstep(0.26, 0.82, length(p));
    c += vec3(0.010, 0.004, 0.008) * (1.0 - l);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;

const pass = (fragmentShader: string, uniforms: Record<string, unknown>) =>
  new ShaderMaterial({vertexShader: VERTEX, fragmentShader, depthTest: false, depthWrite: false, blending: NoBlending, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, {value}]))});

export class Fx {
  private scene3d: WebGLRenderTarget;
  private air: [WebGLRenderTarget, WebGLRenderTarget];
  private lens: WebGLRenderTarget;
  private bloom: UnrealBloomPass;
  private quad = new FullScreenQuad();
  private mats;

  constructor(private gl: WebGLRenderer) {
    const size = gl.getDrawingBufferSize(new Vector2());
    const [w, h] = [size.x, size.y];
    const depth = new DepthTexture(w, h, FloatType);
    depth.minFilter = depth.magFilter = NearestFilter;
    this.scene3d = new WebGLRenderTarget(w, h, {type: HalfFloatType, samples: 4, depthTexture: depth, minFilter: LinearFilter, magFilter: LinearFilter});
    const half = () => new WebGLRenderTarget(w >> 1, h >> 1, {type: HalfFloatType, depthBuffer: false});
    this.air = [half(), half()];
    this.lens = new WebGLRenderTarget(w, h, {type: HalfFloatType, depthBuffer: false});
    this.bloom = new UnrealBloomPass(new Vector2(w >> 1, h >> 1), 0.5, 0.6, 1);
    this.bloom.setSize(w >> 1, h >> 1);
    const small = new Vector2(w >> 1, h >> 1);
    const place = {tDepth: depth, invProj: new Matrix4()};
    this.mats = {
      air: pass(AIR, {...place, size: small, invView: new Matrix4(), sunMatrix: new Matrix4(), hasSun: 0, sunMap: null, tall: 1}),
      smooth: pass(SMOOTH, {...place, map: this.air[0].texture, size: small}),
      lens: pass(LENS, {...place, map: this.scene3d.texture, air: this.air[1].texture, size, focus: 4, blur: 0, haze: 0, hazeColor: new Color()}),
      grade: pass(GRADE, {map: this.lens.texture, exposure: 1, vignette: 0.5}),
    };
  }

  private draw(material: ShaderMaterial, to: WebGLRenderTarget | null) {
    this.quad.material = material;
    this.gl.setRenderTarget(to);
    this.quad.render(this.gl);
  }

  render(scene: Scene, camera: PerspectiveCamera, sun: DirectionalLight | null, look: Look) {
    const {gl, mats} = this;
    gl.setRenderTarget(this.scene3d);
    gl.render(scene, camera);
    for (const m of [mats.air, mats.smooth, mats.lens]) (m.uniforms.invProj.value as Matrix4).copy(camera.projectionMatrixInverse);
    const a = mats.air.uniforms;
    a.invView.value.copy(camera.matrixWorld);
    a.tall.value = camera.projectionMatrix.elements[5] / 2;
    const map = sun?.shadow.map?.depthTexture as Texture | undefined;
    a.hasSun.value = map && look.haze > 0 ? 1 : 0;
    a.sunMap.value = map ?? null;
    if (sun) a.sunMatrix.value.copy(sun.shadow.matrix);
    this.draw(mats.air, this.air[0]);
    this.draw(mats.smooth, this.air[1]);
    const l = mats.lens.uniforms;
    l.focus.value = look.focus;
    l.blur.value = look.blur;
    l.haze.value = look.haze;
    l.hazeColor.value.set(look.hazeColor);
    this.draw(mats.lens, this.lens);
    this.bloom.strength = look.bloom;
    this.bloom.render(gl, this.lens, this.lens, 0, false);
    mats.grade.uniforms.exposure.value = look.exposure;
    mats.grade.uniforms.vignette.value = look.vignette;
    this.draw(mats.grade, null);
  }

  dispose() {
    this.scene3d.depthTexture?.dispose();
    for (const t of [this.scene3d, ...this.air, this.lens]) t.dispose();
    for (const m of Object.values(this.mats)) m.dispose();
    this.bloom.dispose();
    this.quad.dispose();
  }
}

/** A point on the line from `a` to `b`. */
export const between = (a: readonly number[], b: readonly number[], k: number) => new Vector3(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
