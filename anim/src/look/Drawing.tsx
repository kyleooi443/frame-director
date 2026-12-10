import {useThree} from '@react-three/fiber';
import {useContext, useLayoutEffect, useMemo, useRef} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {DoubleSide, LinearFilter, MeshDepthMaterial, MeshDistanceMaterial, SRGBColorSpace, Texture, type WebGLRenderer} from 'three';
import {Figure, type Character, type Pose} from '../characters/Figure';
import {InkDefs, type View} from '../characters/ink';
import {FloorShadow, LightContext, Lit} from './light';
import {useCamera} from './World';

type DrawingProps = {
  /** Left, top, width and height of the drawing, in drawing units. */
  box: [number, number, number, number];
  /** Meters per drawing unit. */
  unit: number;
  /** Texture pixels per drawing unit. Best at 1 to 2 times the size on screen at 4K. Raise it for close-ups. */
  sharpness?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Higher numbers are drawn later. Sets use 0, shadows 1, characters 2. */
  order?: number;
  /** Multiplies every color. White changes nothing; a dark color turns the drawing into a silhouette. */
  tone?: string;
  /** Light it as a rounded figure, with a bright rim and a shadow on the floor. */
  figure?: boolean;
  /** Surface grain: strength, then fineness along and across. */
  grain?: [number, number, number];
  /** Draw it once and keep it. For walls and floors, which are slow to draw and never move. */
  still?: boolean;
  children: React.ReactNode;
};

/** How many pictures each canvas still waits for. The scene is drawn once, when the last one is ready. */
const loading = new WeakMap<WebGLRenderer, number>();
export const waiting = (gl: WebGLRenderer) => (loading.get(gl) ?? 0) > 0;

/** Loads a picture into a texture, holds the frame until it is there, and then draws the scene again. */
const load = (src: string, texture: Texture, gl: WebGLRenderer, advance: (t: number) => void, label: string) => {
  const handle = delayRender(label);
  let open = true;
  loading.set(gl, (loading.get(gl) ?? 0) + 1);
  const done = () => {
    if (!open) return;
    open = false;
    loading.set(gl, (loading.get(gl) ?? 1) - 1);
    if (!waiting(gl)) advance(0); // Remotion drew this frame once already, before the pictures were ready.
    continueRender(handle);
  };
  const img = new Image();
  img.src = src;
  img.decode().then(() => {
    if (!open) return;
    texture.image = img;
    texture.needsUpdate = true;
    done();
  }, (err) => { if (open) cancelRender(err); });
  return done;
};

/**
 * A 2D vector drawing on a flat plane in a three.js scene. The drawing's point (0, 0) lands on `position`.
 * It is redrawn whenever its content changes, and the render waits until the new drawing is on screen.
 */
export const Drawing: React.FC<DrawingProps> = ({box, unit, sharpness = 2, position, rotation, order = 0, tone = '#ffffff', figure, grain, still, children}) => {
  const {advance, gl} = useThree();
  const [x, y, w, h] = box;
  const tilted = rotation !== undefined && rotation[0] !== 0;
  const kept = useRef<string | null>(null);
  const svg = (still && kept.current) || (kept.current = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={box.join(' ')} width={w * sharpness} height={h * sharpness}>
      <InkDefs />
      {children}
    </svg>,
  ));
  const texture = useMemo(() => {
    const t = new Texture();
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 16;
    // Mipmaps blur a drawing that faces the camera. Only a tilted one, such as a floor, needs them.
    if (!tilted) {
      t.generateMipmaps = false;
      t.minFilter = LinearFilter;
    }
    return t;
  }, [tilted]);

  useLayoutEffect(() => load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, texture, gl, advance, 'Drawing a 2D figure'), [svg, texture, gl, advance]);

  // In a solid set, the outline of the drawing throws a real shadow.
  const solid = useContext(LightContext)?.solid ?? false;
  const cast = useMemo(() => [new MeshDepthMaterial({map: texture, alphaTest: 0.5, side: DoubleSide}), new MeshDistanceMaterial({map: texture, alphaTest: 0.5, side: DoubleSide})] as const, [texture]);

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[(x + w / 2) * unit, -(y + h / 2) * unit, 0]} renderOrder={order} castShadow={solid} customDepthMaterial={cast[0]} customDistanceMaterial={cast[1]}>
        <planeGeometry args={[w * unit, h * unit]} />
        <Lit map={texture} color={tone} figure={figure} px={[1 / w, 1 / h]} grain={grain?.[0]} grainSize={grain ? [grain[1], grain[2]] : undefined} />
      </mesh>
      {figure && position && !solid ? <FloorShadow map={texture} left={x * unit} right={(x + w) * unit} height={-y * unit} foot={1 + y / h} at={position} /> : null}
    </group>
  );
};

/** Adult Rizal, 960 units tall, stands 1.61 m. */
const METERS = 1.61 / 960;

/** A drawn character standing in a three.js scene with the feet at `position`, and a soft shadow on the floor. */
export const Cutout: React.FC<{
  who: Character; view: View; pose?: Pose; position: [number, number, number];
  /** Mirror the drawing, so a side view faces the viewer's right. */
  flip?: boolean;
  sharpness?: number;
  tone?: string;
}> = ({who, view, pose, position: [x, y, z], flip, sharpness, tone}) => {
  const camera = useCamera();
  const turn = camera ? Math.atan2(camera.p[0] - x, camera.p[2] - z) : 0;
  return (
  <>
    <mesh renderOrder={1} position={[x, y + 0.004, z + 0.02]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.34 * who.scale, 0.13 * who.scale, 1]}>
      <circleGeometry args={[1, 48]} />
      <meshBasicMaterial color="#1a0f0c" transparent opacity={0.45} depthWrite={false} toneMapped={false} />
    </mesh>
    <Drawing box={[-460, -1060, 920, 1080]} unit={METERS} position={[x, y, z]} rotation={camera ? [0, turn, 0] : undefined} sharpness={sharpness} order={2} tone={tone} figure>
      {/* The extra 9 units lift the ink under the soles above the floor. */}
      <g transform={`scale(${flip ? -1 : 1} 1) translate(0 -969)`}><Figure who={who} view={view} pose={pose} /></g>
    </Drawing>
  </>
  );
};

/** A real picture on a flat surface in the scene, such as the cover of a book. The center lands on `position`. `aged` adds a warm paper tone. */
export const Photo: React.FC<{file: string; w: number; h: number; position: [number, number, number]; rotation?: [number, number, number]; aged?: string}> = ({file, w, h, position, rotation, aged = '#f0dcb4'}) => {
  const {advance, gl} = useThree();
  const texture = useMemo(() => {
    const t = new Texture();
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 16;
    return t;
  }, []);
  useLayoutEffect(() => load(staticFile(`props/${file}`), texture, gl, advance, `Loading ${file}`), [file, texture, gl, advance]);
  return <mesh position={position} rotation={rotation} renderOrder={1}><planeGeometry args={[w, h]} /><Lit map={texture} color={aged} /></mesh>;
};
