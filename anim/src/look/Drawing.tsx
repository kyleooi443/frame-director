import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {cancelRender, continueRender, delayRender} from 'remotion';
import {LinearFilter, SRGBColorSpace, Texture} from 'three';
import {Figure, type Character, type Pose} from '../characters/Figure';
import {InkDefs, type View} from '../characters/ink';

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
  children: React.ReactNode;
};

/**
 * A 2D vector drawing on a flat plane in a three.js scene. The drawing's point (0, 0) lands on `position`.
 * It is redrawn whenever its content changes, and the render waits until the new drawing is on screen.
 */
export const Drawing: React.FC<DrawingProps> = ({box, unit, sharpness = 2, position, rotation, order = 0, tone = '#ffffff', children}) => {
  const advance = useThree((s) => s.advance);
  const [x, y, w, h] = box;
  const tilted = rotation !== undefined;
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={box.join(' ')} width={w * sharpness} height={h * sharpness}>
      <InkDefs />
      {children}
    </svg>,
  );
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

  useLayoutEffect(() => {
    const handle = delayRender('Drawing a 2D figure');
    let stale = false;
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    img.decode().then(() => {
      if (stale) return;
      texture.image = img;
      texture.needsUpdate = true;
      advance(0); // Remotion drew this frame once already, before the texture was ready. Draw it again.
      continueRender(handle);
    }, (err) => {
      if (!stale) cancelRender(err);
    });
    return () => {
      stale = true;
      continueRender(handle);
    };
  }, [svg, texture, advance]);

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[(x + w / 2) * unit, -(y + h / 2) * unit, 0]} renderOrder={order}>
        <planeGeometry args={[w * unit, h * unit]} />
        <meshBasicMaterial map={texture} color={tone} transparent alphaTest={0.02} toneMapped={false} />
      </mesh>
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
}> = ({who, view, pose, position: [x, y, z], flip, sharpness, tone}) => (
  <>
    <mesh renderOrder={1} position={[x, y + 0.004, z + 0.02]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.34 * who.scale, 0.13 * who.scale, 1]}>
      <circleGeometry args={[1, 48]} />
      <meshBasicMaterial color="#1a0f0c" transparent opacity={0.38} depthWrite={false} toneMapped={false} />
    </mesh>
    <Drawing box={[-460, -1060, 920, 1080]} unit={METERS} position={[x, y, z]} sharpness={sharpness} order={2} tone={tone}>
      {/* The extra 9 units lift the ink under the soles above the floor. */}
      <g transform={`scale(${flip ? -1 : 1} 1) translate(0 -969)`}><Figure who={who} view={view} pose={pose} /></g>
    </Drawing>
  </>
);
