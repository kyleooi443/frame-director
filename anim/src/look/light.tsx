import {createContext, useContext, useMemo} from 'react';
import {AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, DoubleSide, ShaderMaterial, Vector2, Vector3, type Texture} from 'three';
import {INK} from '../characters/ink';

// Light for the drawn scenes. Every drawing and box is colored by the same lamps: walls glow near a candle,
// figures get a bright rim on the side of the light and a soft shade on the other, and shadows fall away from it.

export type Lamp = {
  at: [number, number, number];
  color: string;
  power: number;
  /** Meters at which the light is half as strong. A window or the sun uses a large number. */
  reach: number;
};
export type Lighting = {ambient: string; lamps: Lamp[]; /** The set is solid (World.tsx): shadows are real. */ solid?: boolean};

/** Without a provider everything keeps its own colors. */
export const LightContext = createContext<Lighting | null>(null);

const MAX = 4;

const VERTEX = `
  varying vec2 vUv; varying vec3 vWorld; varying vec3 vN;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const FRAGMENT = `
  varying vec2 vUv; varying vec3 vWorld; varying vec3 vN;
  uniform sampler2D map; uniform float hasMap; uniform vec3 tone; uniform vec3 ambient;
  uniform vec3 lampAt[${MAX}]; uniform vec3 lampColor[${MAX}]; uniform float lampReach[${MAX}]; uniform int lamps;
  uniform float figure; uniform vec2 px; uniform float grain; uniform vec2 grainSize; uniform float opacity;

  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return 0.5 * noise(p) + 0.27 * noise(p * 2.1 + 7.3) + 0.15 * noise(p * 4.3 + 1.7) + 0.08 * noise(p * 8.9 + 3.1); }

  void main() {
    vec4 c = hasMap > 0.5 ? texture2D(map, vUv) : vec4(1.0);
    if (c.a < 0.02) discard;
    // Weathering: the same grain everywhere on a surface, fixed in the world, so it does not swim when the camera moves.
    if (grain > 0.0) {
      vec2 g = abs(vN.y) > 0.5 ? vWorld.xz : (abs(vN.x) > 0.5 ? vWorld.zy : vWorld.xy);
      c.rgb *= 1.0 + grain * (fbm(g * grainSize) - 0.5) * 2.0 + grain * 0.5 * (fbm(g * grainSize * 0.17 + 5.0) - 0.5);
    }
    vec3 N = vN;
    if (figure > 0.5) {
      // A flat figure is shaded as if it were round.
      N = normalize(vec3(clamp((vUv.x - 0.5) * 4.4, -1.0, 1.0) * 0.9, 0.12, 0.8));
    }
    vec3 light = ambient;
    vec3 rim = vec3(0.0);
    for (int i = 0; i < ${MAX}; i++) {
      if (i >= lamps) break;
      vec3 d = lampAt[i] - vWorld;
      float far = length(d);
      vec3 L = d / far;
      float fall = 1.0 / (1.0 + pow(far / lampReach[i], 2.0));
      float facing = figure > 0.5 ? 0.35 + 0.65 * max(dot(N, L), 0.0) : 0.3 + 0.7 * max(dot(N, L), 0.0);
      light += lampColor[i] * fall * facing;
      if (figure > 0.5) {
        vec2 to = normalize(L.xy + vec2(0.0001)) * px;
        float open = 0.0;
        open += 1.0 - texture2D(map, vUv + to * 12.0).a;
        open += 1.0 - texture2D(map, vUv + to * 20.0).a;
        open += 1.0 - texture2D(map, vUv + to * 28.0).a;
        rim += lampColor[i] * fall * (open / 3.0) * (1.0 - 0.75 * max(L.z, 0.0));
      }
    }
    vec3 lit = c.rgb * tone * light;
    lit += rim * 0.55 * tone * (0.07 + c.rgb);
    gl_FragColor = vec4(lit, c.a * opacity);
    #include <colorspace_fragment>
  }`;

type LitProps = {
  map?: Texture;
  color?: string;
  /** Shade it as a rounded figure with a rim light. */
  figure?: boolean;
  /** Size of one drawing unit in texture coordinates, for the rim light. */
  px?: [number, number];
  /** Strength of the surface grain, and how fine it is along and across. */
  grain?: number;
  grainSize?: [number, number];
  opacity?: number;
  children?: React.ReactNode;
};

/** The material of every drawing and box. Use it inside a <mesh>. */
export const Lit: React.FC<LitProps> = ({map, color = '#ffffff', figure = false, px = [0, 0], grain = 0, grainSize = [6, 6], opacity = 1}) => {
  const light = useContext(LightContext);
  const material = useMemo(() => new ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, side: DoubleSide,
    uniforms: {
      map: {value: null}, hasMap: {value: 0}, tone: {value: new Color()}, ambient: {value: new Color()}, figure: {value: 0}, px: {value: new Vector2()}, grain: {value: 0}, grainSize: {value: new Vector2()}, opacity: {value: 1},
      lamps: {value: 0}, lampReach: {value: new Array(MAX).fill(1)}, lampAt: {value: Array.from({length: MAX}, () => new Vector3())}, lampColor: {value: Array.from({length: MAX}, () => new Color())},
    },
  }), []);
  const u = material.uniforms;
  u.map.value = map ?? null;
  u.hasMap.value = map ? 1 : 0;
  u.tone.value.set(color);
  u.ambient.value.set(light?.ambient ?? '#ffffff');
  u.figure.value = figure && light ? 1 : 0;
  u.px.value.set(...px);
  u.grain.value = grain;
  u.grainSize.value.set(...grainSize);
  u.opacity.value = opacity;
  u.lamps.value = Math.min(MAX, light?.lamps.length ?? 0);
  light?.lamps.slice(0, MAX).forEach((l, i) => {
    u.lampAt.value[i].set(...l.at);
    u.lampColor.value[i].set(l.color).multiplyScalar(l.power);
    u.lampReach.value[i] = l.reach;
  });
  return <primitive object={material} attach="material" />;
};

/** The black line around a box. */
export const Outline: React.FC = () => <meshBasicMaterial color={INK} side={BackSide} toneMapped={false} />;

// Shadows and glows -------------------------------------------------------------------------------------------------

const UV_VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

const quad = (corners: [number, number, number][], uvs: [number, number][]) => {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([0, 1, 2, 2, 1, 3].flatMap((i) => corners[i])), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array([0, 1, 2, 2, 1, 3].flatMap((i) => uvs[i])), 2));
  return g;
};

/** The shadow a standing figure throws on the floor, away from the first lamp. It gets softer and lighter with distance. */
export const FloorShadow: React.FC<{map: Texture; left: number; right: number; height: number; foot: number; at: [number, number, number]}> = ({map, left, right, height, foot, at}) => {
  const light = useContext(LightContext);
  const lamp = light?.lamps[0];
  const material = useMemo(() => new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, uniforms: {map: {value: null}},
    vertexShader: UV_VERTEX,
    fragmentShader: `varying vec2 vUv; uniform sampler2D map;
      void main() {
        float a = 0.0; float r = 0.004 + 0.03 * vUv.y;
        for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) a += texture2D(map, vUv + vec2(float(x), float(y)) * r * 0.5).a;
        gl_FragColor = vec4(0.05, 0.02, 0.05, (a / 25.0) * mix(0.5, 0.06, smoothstep(0.0, 1.0, vUv.y)));
      }`,
  }), []);
  material.uniforms.map.value = map;
  const key = lamp ? lamp.at.join() + at.join() : '';
  const geometry = useMemo(() => {
    if (!lamp) return null;
    const [dx, dz] = [at[0] - lamp.at[0], at[2] - lamp.at[2]];
    const flat = Math.hypot(dx, dz) || 1;
    const long = Math.min(1.5, (height * flat) / Math.max(0.5, lamp.at[1] - height * 0.6));
    // A shadow that falls exactly sideways would be a thin line, because the figure is flat.
    const z = (dz / flat) * long;
    const deep = Math.abs(z) < 0.5 ? (z < 0 ? -0.5 : 0.5) : z;
    const x = (dx / flat) * long;
    return quad([[left, 0, 0], [right, 0, 0], [left + x, 0, deep], [right + x, 0, deep]], [[0, foot], [1, foot], [0, 1], [1, 1]]);
  }, [key, left, right, height, foot]);
  return geometry ? <mesh geometry={geometry} position={[0, 0.006, 0.01]} renderOrder={1}><primitive object={material} attach="material" /></mesh> : null;
};

/** A soft dark patch under furniture. */
export const Contact: React.FC<{x: number; z: number; w: number; d: number; dark?: number}> = ({x, z, w, d, dark = 0.6}) => {
  const material = useMemo(() => new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: {dark: {value: dark}}, vertexShader: UV_VERTEX,
    fragmentShader: `varying vec2 vUv; uniform float dark; void main() { vec2 p = abs(vUv - 0.5) * 2.0; float a = (1.0 - smoothstep(0.55, 1.0, p.x)) * (1.0 - smoothstep(0.4, 1.0, p.y)); gl_FragColor = vec4(0.04, 0.015, 0.04, a * dark); }`,
  }), [dark]);
  return <mesh position={[x, 0.005, z]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}><planeGeometry args={[w, d]} /><primitive object={material} attach="material" /></mesh>;
};

/** A round glow that adds light, for lamps, candles and the sun. */
export const Glow: React.FC<{at: [number, number, number]; size: number; color?: string; power?: number}> = ({at, size, color = '#ffc46b', power = 0.8}) => {
  const material = useMemo(() => new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: {color: {value: new Color()}, power: {value: 1}}, vertexShader: UV_VERTEX,
    fragmentShader: `varying vec2 vUv; uniform vec3 color; uniform float power; void main() { float r = length(vUv - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - r), 2.6); gl_FragColor = vec4(color * a * power, 1.0); }`,
  }), []);
  material.uniforms.color.value.set(color);
  material.uniforms.power.value = power;
  return <mesh position={at} renderOrder={5}><planeGeometry args={[size, size]} /><primitive object={material} attach="material" /></mesh>;
};

/** Sunlight that falls from a window at `from` to the floor, with the window's bars in the bright patch. */
export const Sunbeam: React.FC<{x: number; y?: number; w?: number; h?: number; wall?: number; lean?: number; out?: number; color?: string; power?: number}> = ({
  x, y = 1.75, w = 1.0, h = 1.15, wall = -1.48, lean = 0.9, out = 1.5, color = '#ffdf9c', power = 0.3,
}) => {
  const beam = useMemo(() => quad(
    [[x - w / 2, y + h / 2, wall], [x + w / 2, y + h / 2, wall], [x + lean - w * 0.62, 0.01, wall + out], [x + lean + w * 0.62, 0.01, wall + out]], [[0, 1], [1, 1], [0, 0], [1, 0]],
  ), [x, y, w, h, wall, lean, out]);
  const patch = useMemo(() => quad(
    [[x + lean * 0.72 - w * 0.55, 0.012, wall + out * 0.5], [x + lean * 0.72 + w * 0.55, 0.012, wall + out * 0.5], [x + lean * 1.25 - w * 0.62, 0.012, wall + out * 1.15], [x + lean * 1.25 + w * 0.62, 0.012, wall + out * 1.15]], [[0, 1], [1, 1], [0, 0], [1, 0]],
  ), [x, w, wall, lean, out]);
  const [air, floor] = useMemo(() => {
    const make = (body: string) => new ShaderMaterial({
      transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: {color: {value: new Color(color)}, power: {value: power}}, vertexShader: UV_VERTEX,
      fragmentShader: `varying vec2 vUv; uniform vec3 color; uniform float power; void main() { ${body} gl_FragColor = vec4(color * a * power, 1.0); }`,
    });
    return [
      make('float a = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x) * mix(0.15, 1.0, vUv.y * vUv.y); a *= 0.8 + 0.2 * sin(vUv.x * 21.0 + vUv.y * 2.0);'),
      make('vec2 p = vUv; float a = smoothstep(0.0, 0.05, p.x) * smoothstep(1.0, 0.95, p.x) * smoothstep(0.0, 0.06, p.y) * smoothstep(1.0, 0.94, p.y); a *= smoothstep(0.02, 0.045, abs(p.x - 0.5)) * smoothstep(0.02, 0.05, abs(p.y - 0.56)); a *= 1.7;'),
    ];
  }, [color, power]);
  return (
    <>
      <mesh geometry={patch} renderOrder={1}><primitive object={floor} attach="material" /></mesh>
      <mesh geometry={beam} renderOrder={3}><primitive object={air} attach="material" /></mesh>
    </>
  );
};

/** Dust that drifts in the light. `t` is in seconds. */
export const Dust: React.FC<{t: number; n?: number; color?: string; box?: [number, number, number, number]}> = ({t, n = 46, color = '#ffe9b8', box = [-1.8, 1.8, 0.2, 2.1]}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const r = (k: number) => { const s = Math.sin((i + 1) * 91.7 + k * 37.3) * 43758.5453; return s - Math.floor(s); };
      const x = box[0] + ((r(1) + 0.012 * t * (r(2) - 0.4)) % 1) * (box[1] - box[0]) + 0.05 * Math.sin(t * 0.6 + i);
      const y = box[2] + ((r(3) + 0.01 * t * (0.3 + r(4))) % 1) * (box[3] - box[2]);
      const size = 0.012 + 0.02 * r(5);
      return <Glow key={i} at={[x, y, -0.9 + 2.2 * r(6)]} size={size * 2.2} color={color} power={0.5 * (0.5 + 0.5 * Math.sin(t * (0.6 + r(7)) + i * 2))} />;
    })}
  </>
);

