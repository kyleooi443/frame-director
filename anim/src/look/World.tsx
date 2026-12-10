import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {createContext, useContext, useEffect, useId, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {BackSide, BoxGeometry, CatmullRomCurve3, Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, FrontSide, MeshStandardMaterial, Path, PCFShadowMap, PerspectiveCamera, ShaderMaterial, Shape, Vector3, type BufferGeometry} from 'three';
import {IdPrefix, InkDefs} from '../characters/ink';
import {waiting} from './Drawing';
import {Fx, type Look} from './fx';
import {Dust, LightContext, type Lamp} from './light';
import {surface, type SurfaceName} from './surfaces';

// A solid 3D set with real lights and shadows, a camera that travels through it, and a lens.
// Meters. The floor is y = 0, the camera looks toward -z. Characters are flat drawings that turn to the camera.

export type V3 = [number, number, number];

/** One stop of the camera: the moment in the shot (0 to 1), where it stands, what it looks at, and its angle of view. */
export type Stop = {at?: number; p: V3; look: V3; fov?: number};
export type Sun = {
  /** Where the light comes from, and the point it aims at. */
  from: V3; to?: V3; color?: string; power?: number;
  /** Half the width of the area that gets sharp shadows, in meters. */
  area?: number;
};
export type Bulb = Lamp & {shadow?: boolean};

/** Where the camera is in this frame. Characters use it to face the viewer. */
export const CameraContext = createContext<{p: V3} | null>(null);

const track = (stops: Stop[], k: number) => {
  const n = stops.length - 1;
  if (n < 1) return {p: stops[0].p, look: stops[0].look, fov: stops[0].fov ?? 34};
  const when = stops.map((s, i) => s.at ?? i / n);
  // Slow start and slow stop, but never a full halt: the next shot cuts in while the camera still moves.
  const e = 0.35 * k + 0.65 * (k * k * (3 - 2 * k));
  let i = 0;
  while (i < n - 1 && e > when[i + 1]) i++;
  const u = (i + Math.min(1, Math.max(0, (e - when[i]) / (when[i + 1] - when[i])))) / n;
  const on = (key: 'p' | 'look'): V3 => {
    const pts = stops.map((s) => new Vector3(...s[key]));
    const v = n === 1 ? pts[0].lerp(pts[1], u) : new CatmullRomCurve3(pts, false, 'centripetal').getPoint(u);
    return [v.x, v.y, v.z];
  };
  const j = Math.min(n - 1, Math.floor(u * n));
  const f = (s: Stop) => s.fov ?? 34;
  return {p: on('p'), look: on('look'), fov: f(stops[j]) + (f(stops[j + 1]) - f(stops[j])) * (u * n - j)};
};

const Render: React.FC<{p: V3; look: V3; fov: number; lens: Look}> = ({p, look, fov, lens}) => {
  const {gl, scene, camera} = useThree();
  const fx = useRef<Fx | null>(null);
  useEffect(() => () => { fx.current?.dispose(); fx.current = null; }, []);
  useFrame(() => {
    if (waiting(gl)) return; // the drawings of this frame are not ready: the last one to finish asks for the picture again
    const c = camera as PerspectiveCamera;
    c.position.set(...p);
    c.fov = fov;
    c.near = 0.1;
    c.far = 160;
    c.updateProjectionMatrix();
    c.lookAt(...look);
    c.updateMatrixWorld();
    fx.current ??= new Fx(gl);
    const sun = scene.getObjectByName('sun');
    fx.current.render(scene, c, sun instanceof DirectionalLight ? sun : null, lens);
  }, 1);
  return null;
};

const SunLight: React.FC<{sun: Sun}> = ({sun: {from, to = [0, 0, 0], color = '#ffe2b0', power = 1, area = 7}}) => {
  const light = useMemo(() => {
    const l = new DirectionalLight();
    l.name = 'sun';
    l.castShadow = true;
    l.shadow.mapSize.set(4096, 4096);
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.02;
    l.shadow.radius = 2.4;
    return l;
  }, []);
  light.color.set(color);
  light.intensity = Math.PI * power;
  light.position.set(...from);
  light.target.position.set(...to);
  const c = light.shadow.camera;
  [c.left, c.right, c.top, c.bottom, c.near, c.far] = [-area, area, area, -area, 0.5, 60];
  c.updateProjectionMatrix();
  return <><primitive object={light} /><primitive object={light.target} /></>;
};

const FONT = '"Bodoni 72", Didot, Baskerville, serif';

/** The yellow year plate in the upper right corner and the name of the place in the upper left. */
const Labels: React.FC<{year?: string; place?: string}> = ({year, place}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const k = Math.min(1, Math.max(0, (t - 0.15) / 0.35));
  const pop = 1 - (1 - k) ** 3;
  return (
    <>
      {year ? (
        <div style={{position: 'absolute', top: 52, right: 62, transform: `skewX(-10deg) translateY(${-130 * (1 - pop)}px)`, background: 'linear-gradient(#f0c63a, #d9a41c)', border: '5px solid #17100e', boxShadow: '9px 10px 0 #17100e', padding: '3px 34px 7px'}}>
          <div style={{transform: 'skewX(10deg)', font: `700 66px ${FONT}`, letterSpacing: 3, color: '#17100e', lineHeight: 1.16}}>{year}</div>
        </div>
      ) : null}
      {place ? <div style={{position: 'absolute', top: 68, left: 72, opacity: pop, font: `700 46px ${FONT}`, letterSpacing: 6, color: '#fff3d6', textShadow: '0 0 4px #17100e, 0 3px 5px rgba(23,16,14,0.95), 0 0 26px rgba(23,16,14,0.8)'}}>{place.toUpperCase()}</div> : null}
    </>
  );
};

export const World: React.FC<{
  /** The camera travels through these stops during the shot. */
  path: Stop[];
  sun?: Sun; bulbs?: Bulb[];
  /** Light from everywhere: its color from above, from below, and its strength. */
  sky?: [string, string, number];
  /** Color far away, and the distances where it starts and ends. */
  fog?: [string, number, number];
  lens?: Partial<Omit<Look, 'focus'>>;
  /** Point that stays sharp. Without it, the point the camera looks at. */
  focus?: V3;
  dust?: string | false;
  dustBox?: [number, number, number, number];
  year?: string; place?: string;
  /** Labels and drawings on top of the picture, laid out at 1920x1080. */
  over?: React.ReactNode;
  children: React.ReactNode;
}> = ({path, sun, bulbs = [], sky = ['#fff4e0', '#8a6a50', 0.5], fog, lens, focus, dust = '#ffe3b0', dustBox, year, place, over, children}) => {
  const frame = useCurrentFrame();
  const id = useId();
  const {width, height, fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const at = track(path, Math.min(1, frame / Math.max(1, durationInFrames - 1)));
  // The small drift of a camera held by a person.
  const p: V3 = [at.p[0] + 0.012 * Math.sin(t * 0.9), at.p[1] + 0.008 * Math.sin(t * 1.3 + 1), at.p[2]];
  const f = focus ?? at.look;
  const look: Look = {blur: 0.012, bloom: 0.42, haze: 0, hazeColor: sun?.color ?? '#ffe2b0', exposure: 1.18, vignette: 0.55, ...lens, focus: Math.hypot(f[0] - p[0], f[1] - p[1], f[2] - p[2])};
  const pale = (c: string, k: number) => `#${new Color(c).lerp(new Color('#ffffff'), k).getHexString()}`;
  // Faces stay readable and near white: the light on figures is paler and more even than the light on the set.
  const lamps: Lamp[] = [...(sun ? [{at: sun.from.map((v, i) => v * 60 - 59 * (sun.to ?? [0, 0, 0])[i]) as V3, color: pale(sun.color ?? '#ffe2b0', 0.4), power: (sun.power ?? 1) * 0.5, reach: 1e6}] : []), ...bulbs.map((b) => ({...b, color: pale(b.color, 0.4), power: b.power * 0.85}))];
  const ambient = `#${new Color(pale(sky[0], 0.6)).multiplyScalar(Math.min(0.8, 0.3 + sky[2] * 0.62)).getHexString()}`;
  return (
    <AbsoluteFill style={{backgroundColor: '#0d0706'}}>
      <ThreeCanvas width={width} height={height} flat shadows={{type: PCFShadowMap}} gl={{antialias: false}} camera={{fov: at.fov, position: p, near: 0.1, far: 160}}>
        <CameraContext.Provider value={{p}}>
          <LightContext.Provider value={{ambient, lamps, solid: true}}>
            <Render p={p} look={at.look} fov={at.fov} lens={look} />
            {fog ? <fog attach="fog" args={fog} /> : null}
            <hemisphereLight args={[sky[0], sky[1], Math.PI * sky[2]]} />
            {sun ? <SunLight sun={sun} /> : null}
            {bulbs.map((b, i) => <pointLight key={i} position={b.at} color={b.color} intensity={Math.PI * b.power * b.reach ** 2} decay={2} castShadow={b.shadow ?? false} shadow-mapSize={[1024, 1024]} shadow-bias={-0.004} shadow-normalBias={0.03} shadow-radius={3} shadow-camera-near={0.12} shadow-camera-far={12} />)}
            {children}
            {dust ? <Dust t={t} color={dust} box={dustBox} /> : null}
          </LightContext.Provider>
        </CameraContext.Provider>
      </ThreeCanvas>
      <Labels year={year} place={place} />
      {over ? <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%"><InkDefs /><IdPrefix.Provider value={id}>{over}</IdPrefix.Provider></svg></AbsoluteFill> : null}
    </AbsoluteFill>
  );
};

// Solid pieces ----------------------------------------------------------------------------------------------------------

export type Skin = {
  /** What it is made of (surfaces.ts), with its own color or a new one. */
  of?: SurfaceName; color?: string; second?: string;
  rough?: number; metal?: number;
  /** Depth of the relief. */
  relief?: number;
  /** Light that the thing gives off by itself. */
  glow?: string; glowPower?: number;
  /** Width of the ink line on the edges, in meters. Only for boxes. */
  ink?: number;
  opacity?: number;
  both?: boolean;
};

const skins = new Map<string, MeshStandardMaterial>();

const skin = ({of = 'plain', color, second, rough = 0.86, metal = 0, relief = 1.6, glow, glowPower = 1, ink = 0, opacity = 1, both}: Skin) => {
  const key = JSON.stringify([of, color, second, rough, metal, relief, glow, glowPower, ink, opacity, both]);
  const old = skins.get(key);
  if (old) return old;
  const map = surface(of, color, second);
  const m = new MeshStandardMaterial({map, bumpMap: map, bumpScale: relief, roughness: rough, metalness: metal, opacity, transparent: opacity < 1, side: both ? DoubleSide : FrontSide});
  if (glow) {
    m.emissive.set(glow);
    m.emissiveIntensity = glowPower;
  }
  if (ink) {
    // An ink line along the edges of every face, as wide near the camera as far from it.
    m.onBeforeCompile = (s) => {
      s.uniforms.ink = {value: ink};
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 face; varying vec4 vFace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFace = face;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vFace; uniform float ink;')
        .replace('#include <opaque_fragment>', 'vec2 edge = vFace.zw - abs(vFace.xy); float near = min(edge.x, edge.y); float soft = fwidth(near) + 0.0005; outgoingLight *= mix(0.06, 1.0, smoothstep(ink - soft, ink + soft, near));\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'ink';
  }
  skins.set(key, m);
  return m;
};

/** The material of a solid piece. Use it inside a <mesh>. */
export const Of: React.FC<Skin> = (s) => <primitive object={skin(s)} attach="material" dispose={null} />;

/** A box whose texture coordinates are in meters, with room for ink edges. `seed` moves the grain. */
const boxOf = (w: number, h: number, d: number, seed: number, turn: boolean) => {
  const g = new BoxGeometry(w, h, d);
  const uv = g.getAttribute('uv');
  const face: number[] = [];
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < 24; i++) {
    const [a, b] = dims[Math.floor(i / 4)];
    const [x, y] = [(uv.getX(i) - 0.5) * a, (uv.getY(i) - 0.5) * b];
    face.push(x, y, a / 2, b / 2);
    // Wood grain runs along the long side of the piece.
    const along = turn ? b > a : false;
    uv.setXY(i, (along ? y : x) + seed * 0.37, (along ? x : y) + seed * 0.61);
  }
  g.setAttribute('face', new Float32BufferAttribute(face, 4));
  return g;
};

const GRAINED: SurfaceName[] = ['wood', 'crate', 'boards'];

/** A solid box. `at` is its center. */
export const Block: React.FC<Skin & {at?: V3; size: V3; rot?: V3; seed?: number; shadow?: boolean}> = ({at = [0, 0, 0], size, rot, seed = 0, shadow = true, ...s}) => {
  const g = useMemo(() => boxOf(...size, seed, GRAINED.includes(s.of ?? 'wood')), [size.join(), seed, s.of]);
  return <mesh geometry={g} position={at} rotation={rot} castShadow={shadow} receiveShadow><Of of="wood" ink={Math.min(0.009, Math.min(...size) * 0.2)} {...s} /></mesh>;
};

/** A round piece, standing up. `r` is the radius at the top and at the bottom. */
export const Round: React.FC<Skin & {at?: V3; r: number | [number, number]; h: number; rot?: V3; sides?: number; shadow?: boolean}> = ({at = [0, 0, 0], r, h, rot, sides = 28, shadow = true, ...s}) => {
  const [a, b] = typeof r === 'number' ? [r, r] : r;
  return <mesh position={at} rotation={rot} castShadow={shadow} receiveShadow><cylinderGeometry args={[a, b, h, sides]} /><Of {...s} /></mesh>;
};

export const Ball: React.FC<Skin & {at: V3; r: number; squash?: V3; shadow?: boolean}> = ({at, r, squash = [1, 1, 1], shadow = true, ...s}) => (
  <mesh position={at} scale={squash} castShadow={shadow} receiveShadow><sphereGeometry args={[r, 28, 18]} /><Of {...s} /></mesh>
);

/** A flat piece of ground, seen from above. Its texture is in meters. */
export const Ground: React.FC<Skin & {w?: number; d?: number; at?: V3}> = ({w = 60, d = 60, at = [0, 0, 0], ...s}) => {
  const g = useMemo(() => flat(w, d), [w, d]);
  return <mesh geometry={g} position={at} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><Of {...s} /></mesh>;
};

const flat = (w: number, h: number): BufferGeometry => {
  const s = new Shape();
  s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath();
  return new ExtrudeGeometry(s, {depth: 0.001, bevelEnabled: false});
};

/** An opening in a wall: its center, the height of its lower edge, width and height. `round` makes an arch on top. */
export type Hole = {x: number; y: number; w: number; h: number; round?: boolean};

/** A wall with real openings, so light falls through. It stands at z = 0 and is `thick` deep, away from the viewer. */
export const Wall: React.FC<Skin & {w: number; h: number; thick?: number; holes?: Hole[]; at?: V3; rot?: V3; children?: React.ReactNode}> = ({w, h, thick = 0.22, holes = [], at, rot, children, ...s}) => {
  const g = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(w / 2, h); shape.lineTo(-w / 2, h); shape.closePath();
    for (const o of holes) {
      const hole = new Path();
      const [l, r, t] = [o.x - o.w / 2, o.x + o.w / 2, o.y + o.h];
      hole.moveTo(l, o.y);
      hole.lineTo(l, o.round ? t - o.w / 2 : t);
      if (o.round) hole.absarc(o.x, t - o.w / 2, o.w / 2, Math.PI, 0, true);
      else hole.lineTo(r, t);
      hole.lineTo(r, o.y);
      hole.closePath();
      shape.holes.push(hole);
    }
    const geometry = new ExtrudeGeometry(shape, {depth: thick, bevelEnabled: false, curveSegments: 24});
    geometry.translate(0, 0, -thick);
    return geometry;
  }, [w, h, thick, JSON.stringify(holes)]);
  return <group position={at} rotation={rot}><mesh geometry={g} castShadow receiveShadow><Of {...s} /></mesh>{children}</group>;
};

/** The sky: a dome with a color at the top, one at the horizon, and the glow of the sun. */
export const Sky: React.FC<{top: string; low: string; sun?: V3; sunColor?: string; sunSize?: number; power?: number}> = ({top, low, sun, sunColor = '#fff0c4', sunSize = 0.05, power = 1}) => {
  const material = useMemo(() => new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms: {top: {value: new Color()}, low: {value: new Color()}, sun: {value: new Vector3()}, sunColor: {value: new Color()}, sunSize: {value: 0}, power: {value: 1}},
    vertexShader: 'varying vec3 dir; void main() { dir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 dir; uniform vec3 top, low, sun, sunColor; uniform float sunSize, power;
      void main() {
        vec3 d = normalize(dir);
        vec3 c = mix(low, top, pow(clamp(d.y * 1.9, 0.0, 1.0), 0.62));
        if (sunSize > 0.0) { float a = acos(clamp(dot(d, normalize(sun)), -1.0, 1.0)); c += sunColor * (3.2 * smoothstep(sunSize, sunSize * 0.72, a) + 0.75 * exp(-a * 6.5) + 0.3 * exp(-a * 2.2)); }
        gl_FragColor = vec4(c * power, 1.0);
      }`,
  }), []);
  const u = material.uniforms;
  u.top.value.set(top);
  u.low.value.set(low);
  u.sun.value.set(...(sun ?? [0, 1, 0]));
  u.sunColor.value.set(sunColor);
  u.sunSize.value = sun ? sunSize : 0;
  u.power.value = power;
  return <mesh renderOrder={-10}><sphereGeometry args={[140, 48, 24]} /><primitive object={material} attach="material" /></mesh>;
};

export const useCamera = () => useContext(CameraContext);
