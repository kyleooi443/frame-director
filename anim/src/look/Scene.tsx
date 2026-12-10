import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useId} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {IdPrefix, INK, InkDefs, Line, Part} from '../characters/ink';
import {Drawing} from './Drawing';
import {Contact, Dust, LightContext, Lit, Outline, type Lamp, type Lighting} from './light';

// 3D sets for drawn characters: a drawn back wall or landscape, a drawn floor, solid boxes, lamps and a slow camera.
// Meters in the scene. Back drawings use their own units: x from -1500 to 1500, y from -1100 (top) to 0 (floor).

const MOODS: Record<'day' | 'dusk' | 'night', Lighting & {veil: string; dust: string}> = {
  day: {ambient: '#bdb6b4', lamps: [{at: [2.4, 2.8, 2.2], color: '#ffe0aa', power: 0.82, reach: 9}], veil: 'radial-gradient(ellipse at 50% 42%, transparent 55%, rgba(30,10,22,0.42) 100%)', dust: '#ffe9b8'},
  dusk: {ambient: '#93808c', lamps: [{at: [-2.2, 2.3, 2], color: '#ffb468', power: 0.95, reach: 6}], veil: 'radial-gradient(ellipse at 50% 42%, transparent 46%, rgba(24,8,28,0.6) 100%)', dust: '#ffce8a'},
  night: {ambient: '#6f78a2', lamps: [{at: [0, 2.2, 1.6], color: '#ffb45e', power: 0.7, reach: 2.6}], veil: 'radial-gradient(ellipse at 50% 44%, transparent 38%, rgba(6,5,20,0.78) 100%)', dust: '#ffc87a'},
};

const Camera: React.FC<{x: number; z: number; aim: number}> = ({x, z, aim}) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(x, 1.05, z);
  camera.lookAt(aim, 0.82, 0);
  camera.updateMatrixWorld();
  return null;
};

type Move = [number, number];

export const Scene: React.FC<{
  back: React.ReactNode; floor: React.ReactNode;
  /** How far behind the characters the back drawing stands, and its size in meters per unit. */
  far?: number; unit?: number;
  /** Camera position and the point it looks at, from the start of the shot to the end. */
  x?: Move; z?: Move; aim?: Move;
  mood?: keyof typeof MOODS;
  /** Lamps of this set. The first one throws the shadows; the mood's own lamp comes after them. */
  lamps?: Lamp[];
  /** Grain of the back and the floor: strength, then fineness along and across. */
  backGrain?: [number, number, number]; floorGrain?: [number, number, number];
  dust?: boolean;
  /** Labels and drawings on top of the picture, laid out at 1920x1080. */
  over?: React.ReactNode;
  children?: React.ReactNode;
}> = ({back, floor, far = 1.5, unit = 0.0026, x = [-0.3, 0.3], z = [4.2, 3.9], aim, mood = 'day', lamps = [], backGrain = [0.14, 5, 5], floorGrain = [0.2, 3, 26], dust = true, over, children}) => {
  const frame = useCurrentFrame();
  const {width, height, fps, durationInFrames} = useVideoConfig();
  const at = (m: Move) => interpolate(frame, [0, durationInFrames], m, {easing: Easing.inOut(Easing.sin), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const m = MOODS[mood];
  return (
    <AbsoluteFill style={{backgroundColor: '#1b100d'}}>
      <ThreeCanvas width={width} height={height} flat camera={{fov: 32, position: [0, 1, 4]}} style={{filter: 'contrast(1.06) saturate(1.1)'}}>
        <LightContext.Provider value={{ambient: m.ambient, lamps: [...lamps, ...m.lamps]}}>
          <Camera x={at(x)} z={at(z)} aim={aim ? at(aim) : at(x) * 0.25} />
          <Drawing still box={[-1500, -1100, 3000, 1100]} unit={unit} position={[0, 0, -far]} grain={backGrain}>{back}</Drawing>
          <Drawing still box={[-1500, 0, 3000, 1600]} unit={unit} position={[0, 0, -far]} rotation={[-Math.PI / 2, 0, 0]} sharpness={1.5} grain={floorGrain}>{floor}</Drawing>
          {children}
          {dust ? <Dust t={frame / fps} color={m.dust} /> : null}
        </LightContext.Provider>
      </ThreeCanvas>
      <AbsoluteFill style={{background: m.veil}} />
      {over ? (
        <AbsoluteFill>
          <svg viewBox="0 0 1920 1080" width="100%" height="100%"><InkDefs /><IdPrefix.Provider value={useId()}>{over}</IdPrefix.Provider></svg>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// Solid things --------------------------------------------------------------------------------------------------------

/** A solid box with an ink outline. `at` is its center. */
export const Box: React.FC<{at: [number, number, number]; size: [number, number, number]; color: string; grain?: [number, number, number]}> = ({at, size, color, grain = [0.3, 4, 34]}) => (
  <group position={at}>
    <mesh><boxGeometry args={size} /><Lit color={color} grain={grain[0]} grainSize={[grain[1], grain[2]]} /></mesh>
    <mesh><boxGeometry args={[size[0] + 0.02, size[1] + 0.02, size[2] + 0.02]} /><Outline /></mesh>
  </group>
);

/** A table with a closed front, or with legs, an apron and a drawer. `top` is the height of the top. */
export const Table: React.FC<{x: number; z: number; w: number; top: number; d?: number; color?: string; closed?: boolean}> = ({x, z, w, top, d = 0.45, color = '#9a6540', closed}) => (
  <>
    <Contact x={x} z={z + 0.06} w={w * 1.25} d={d * 2} />
    <Box at={[x, top - 0.02, z]} size={[w, 0.04, d]} color={color} />
    {closed ? (
      <>
        <Box at={[x, (top - 0.05) / 2, z]} size={[w - 0.08, top - 0.06, d - 0.06]} color={shift(color, -0.12)} />
        {Array.from({length: Math.max(2, Math.round(w / 0.55))}, (_, i, a = Math.max(2, Math.round(w / 0.55))) => (
          <Box key={i} at={[x + ((i + 0.5) / a - 0.5) * (w - 0.12), (top - 0.05) / 2, z + d / 2 - 0.03]} size={[(w - 0.12) / a - 0.07, top - 0.2, 0.02]} color={shift(color, 0.02)} />
        ))}
      </>
    ) : (
      <>
        <Box at={[x, top - 0.09, z]} size={[w - 0.1, 0.1, d - 0.08]} color={shift(color, -0.12)} />
        <Box at={[x, top - 0.09, z + d / 2 - 0.03]} size={[Math.min(0.4, w * 0.34), 0.07, 0.02]} color={shift(color, 0.03)} />
        <mesh position={[x, top - 0.09, z + d / 2 - 0.005]}><sphereGeometry args={[0.015, 12, 8]} /><Lit color="#d9b457" /></mesh>
        {[-1, 1].flatMap((s) => [-1, 1].map((e) => <Box key={`${s}${e}`} at={[x + s * (w / 2 - 0.08), (top - 0.14) / 2, z + e * (d / 2 - 0.07)]} size={[0.055, top - 0.15, 0.055]} color={shift(color, -0.2)} />))}
      </>
    )}
  </>
);

/** A wooden chair seen from its side or front. It faces the viewer's right, or left with `flip`. */
export const Chair: React.FC<{x: number; z: number; seat?: number; flip?: boolean; color?: string}> = ({x, z, seat = 0.26, flip, color = '#6e4329'}) => {
  const s = flip ? 1 : -1;
  return (
    <>
      <Contact x={x} z={z} w={0.75} d={0.5} />
      <Box at={[x, seat, z]} size={[0.44, 0.04, 0.34]} color={color} />
      {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Box key={`${a}${b}`} at={[x + a * 0.18, seat / 2 - 0.01, z + b * 0.13]} size={[0.035, seat - 0.02, 0.035]} color={shift(color, -0.15)} />))}
      {[-1, 1].map((b) => <Box key={b} at={[x + s * 0.2, seat + 0.27, z + b * 0.14]} size={[0.035, 0.52, 0.035]} color={shift(color, -0.1)} />)}
      {[0.18, 0.34, 0.5].map((y) => <Box key={y} at={[x + s * 0.2, seat + y, z]} size={[0.025, 0.06, 0.28]} color={color} />)}
    </>
  );
};

/** A stack of closed books. */
export const Books: React.FC<{x: number; y: number; z: number; n?: number; seed?: number}> = ({x, y, z, n = 3, seed = 0}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const c = SPINES[(i * 3 + seed * 2) % SPINES.length];
      const w = 0.3 - 0.03 * pick(seed + i);
      return (
        <group key={i} position={[x + 0.03 * (pick(seed + i + 9) - 0.5), y + 0.028 + i * 0.056, z]} rotation={[0, 0.3 * (pick(seed + i + 4) - 0.5), 0]}>
          <Box at={[0, 0, 0]} size={[w, 0.05, 0.21]} color={c} grain={[0.1, 8, 8]} />
          <mesh position={[0.008, 0, 0.002]}><boxGeometry args={[w - 0.012, 0.032, 0.212]} /><Lit color="#efe2c2" grain={0.2} grainSize={[2, 120]} /></mesh>
          {[-0.09, 0.09].map((b) => <mesh key={b} position={[b, 0, 0.1065]}><planeGeometry args={[0.008, 0.05]} /><Lit color="#d9b457" /></mesh>)}
        </group>
      );
    })}
  </>
);

/** A drawing that stands on the floor like a stage flat. (0, 0) is its foot. */
export const Flat: React.FC<{at: [number, number, number]; box: [number, number, number, number]; unit?: number; order?: number; sharpness?: number; still?: boolean; children: React.ReactNode}> = ({at, box, unit = 0.0017, order = 1, sharpness = 1.5, still, children}) => (
  <Drawing box={box} unit={unit} position={at} order={order} sharpness={sharpness} still={still}>{children}</Drawing>
);

/** Something dark and out of focus close to the camera, for depth. */
export const Near: React.FC<{at: [number, number, number]; box: [number, number, number, number]; unit?: number; blur?: number; children: React.ReactNode}> = ({at, box, unit = 0.0012, blur = 14, children}) => (
  <Drawing still box={box} unit={unit} position={at} order={4} sharpness={0.6} tone="#6b5a58">
    <filter id="near" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter>
    <g filter="url(#near)">{children}</g>
  </Drawing>
);

// Drawing helpers -------------------------------------------------------------------------------------------------------

const full = 'M-1500 -1100 H1500 V0 H-1500 Z';

/** Fixed pseudo-random number from 0 to 1. */
const pick = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

/** The same color, lighter (positive) or darker (negative). */
export const shift = (hex: string, by: number) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `#${c.map((v) => Math.round(by > 0 ? v + (255 - v) * by : v * (1 + by)).toString(16).padStart(2, '0')).join('')}`;
};

/** Darkness that gathers under the ceiling, at the floor and in the corners. */
const Corners: React.FC = () => (
  <>
    <linearGradient id="roomTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#140a0c" stopOpacity="0.62" /><stop offset="1" stopColor="#140a0c" stopOpacity="0" /></linearGradient>
    <linearGradient id="roomLow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#140a0c" stopOpacity="0.5" /><stop offset="1" stopColor="#140a0c" stopOpacity="0" /></linearGradient>
    <linearGradient id="roomSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#140a0c" stopOpacity="0.5" /><stop offset="0.2" stopColor="#140a0c" stopOpacity="0" /><stop offset="0.8" stopColor="#140a0c" stopOpacity="0" /><stop offset="1" stopColor="#140a0c" stopOpacity="0.5" /></linearGradient>
    <rect x={-1500} y={-1100} width={3000} height={420} fill="url(#roomTop)" /><rect x={-1500} y={-150} width={3000} height={150} fill="url(#roomLow)" /><path d={full} fill="url(#roomSide)" />
  </>
);

// Walls ------------------------------------------------------------------------------------------------------------------

export const Boards: React.FC<{color?: string; children?: React.ReactNode}> = ({color = '#9c6b4a', children}) => {
  const dark = shift(color, -0.42);
  return (
    <>
      {Array.from({length: 25}, (_, i) => {
        const x = -1500 + i * 125;
        const c = shift(color, (pick(i) - 0.55) * 0.3);
        return (
          <g key={i}>
            <rect x={x} y={-1100} width={126} height={1100} fill={c} />
            {[0, 1, 2, 3, 4].map((g) => { const gx = x + 14 + g * 23 + 10 * pick(i * 5 + g); const b = 12 * (pick(i + g * 3) - 0.5); return <path key={g} d={`M${gx} -1100 C${gx + b} -800 ${gx - b} -420 ${gx + b / 2} 0`} fill="none" stroke={dark} strokeOpacity={0.2 + 0.25 * pick(i * 7 + g)} strokeWidth={3 + 2 * pick(g + i)} />; })}
            {pick(i + 40) > 0.45 ? <g transform={`translate(${x + 40 + 46 * pick(i + 2)} ${-980 + 800 * pick(i + 70)})`}><ellipse rx={13} ry={21} fill={dark} opacity={0.5} /><ellipse rx={6} ry={11} fill={dark} opacity={0.8} /><path d="M-20 -48 C-24 0 -22 20 -14 52 M20 -48 C26 0 22 20 14 52" fill="none" stroke={dark} strokeOpacity={0.4} strokeWidth={4} /></g> : null}
            {[-870, -112].map((y) => <g key={y}><circle cx={x + 28} cy={y} r={5} fill={INK} opacity={0.7} /><circle cx={x + 98} cy={y} r={5} fill={INK} opacity={0.7} /></g>)}
            <Line d={`M${x} -1100 V0`} w={i % 3 ? 5 : 8} color={shift(color, -0.62)} /><path d={`M${x + 7} -1100 V0`} stroke={shift(color, 0.3)} strokeOpacity={0.4} strokeWidth={4} />
          </g>
        );
      })}
      {children}
      <Part id="beam" d="M-1510 -1000 H1510 V-926 H-1510 Z" fill={shift(color, -0.3)} light={shift(color, 0.15)} ink={10} />
      <rect x={-1500} y={-926} width={3000} height={46} fill="#140a0c" opacity={0.28} />
      {[-1180, 0, 1180].map((x) => <Part key={x} id={`end${x}`} d={`M${x - 42} -1012 H${x + 42} V-900 H${x - 42} Z`} fill={shift(color, -0.38)} light={shift(color, 0.1)} ink={9} />)}
      <Part id="base" d="M-1510 -66 H1510 V4 H-1510 Z" fill={shift(color, -0.36)} light={shift(color, 0.12)} ink={9} /><Line d="M-1500 -46 H1500" w={4} />
      <Corners />
    </>
  );
};

export const Plaster: React.FC<{color?: string; rail?: string; plain?: boolean; children?: React.ReactNode}> = ({color = '#b9a27a', rail = '#6b4a34', plain, children}) => (
  <>
    <path d={full} fill={color} />
    {plain ? null : (
      <>
        <pattern id="paper" width={150} height={190} patternUnits="userSpaceOnUse">
          <path d="M75 14 C98 44 98 66 75 96 C52 66 52 44 75 14 Z M75 96 C112 92 126 112 120 140 C98 138 82 122 75 96 Z M75 96 C38 92 24 112 30 140 C52 138 68 122 75 96 Z M75 110 V176" fill="none" stroke={shift(color, 0.32)} strokeWidth={5} opacity={0.6} />
          <circle cx={75} cy={56} r={8} fill={shift(color, 0.32)} opacity={0.55} /><circle cx={0} cy={180} r={7} fill={shift(color, -0.2)} opacity={0.5} /><circle cx={150} cy={180} r={7} fill={shift(color, -0.2)} opacity={0.5} />
        </pattern>
        <path d={full} fill="url(#paper)" />
        {Array.from({length: 21}, (_, i) => <rect key={i} x={-1500 + i * 150 - 8} y={-1100} width={16} height={1100} fill={shift(color, -0.14)} opacity={0.5} />)}
      </>
    )}
    {Array.from({length: 9}, (_, i) => <ellipse key={i} cx={-1400 + 2800 * pick(i)} cy={-1000 + 640 * pick(i + 20)} rx={90 + 150 * pick(i + 5)} ry={50 + 90 * pick(i + 8)} fill={i % 2 ? shift(color, -0.3) : shift(color, 0.3)} opacity={0.12} />)}
    {[[-1010, -880], [470, -640], [1330, -900]].map(([x, y]) => <path key={x} d={`M${x} ${y} l26 34 l-14 30 l34 40 l-10 26 l22 34 M${x + 12} ${y + 64} l-36 24 l-8 30`} fill="none" stroke={shift(color, -0.5)} strokeWidth={4} opacity={0.55} />)}
    {children}
    {/* Molding under the ceiling, then the wood paneling below. */}
    <Part id="cornice" d="M-1510 -1110 H1510 V-962 H-1510 Z" fill={shift(rail, 0.08)} light={shift(rail, 0.4)} ink={9} /><Line d="M-1500 -992 H1500" w={5} />
    {Array.from({length: 41}, (_, i) => <rect key={i} x={-1492 + i * 74} y={-1030} width={38} height={30} fill={shift(rail, -0.25)} stroke={INK} strokeWidth={4} />)}
    <rect x={-1500} y={-958} width={3000} height={44} fill="#140a0c" opacity={0.25} />
    <rect x={-1500} y={-300} width={3000} height={300} fill={rail} />
    {Array.from({length: 16}, (_, i) => {
      const x = -1482 + i * 188;
      return (
        <g key={i}>
          <rect x={x} y={-246} width={164} height={178} fill={shift(rail, -0.16)} stroke={INK} strokeOpacity={0.8} strokeWidth={6} />
          <path d={`M${x + 20} ${-88} V${-226} H${x + 144}`} fill="none" stroke={INK} strokeOpacity={0.45} strokeWidth={7} /><path d={`M${x + 144} ${-226} V${-88} H${x + 20}`} fill="none" stroke={shift(rail, 0.35)} strokeOpacity={0.7} strokeWidth={6} />
          <rect x={x + 26} y={-220} width={112} height={126} fill={shift(rail, 0.06 + 0.1 * pick(i))} />
        </g>
      );
    })}
    <Part id="rail" d="M-1510 -322 H1510 V-278 H-1510 Z" fill={shift(rail, 0.1)} light={shift(rail, 0.45)} ink={9} /><rect x={-1500} y={-276} width={3000} height={18} fill="#140a0c" opacity={0.35} />
    <Part id="base" d="M-1510 -52 H1510 V4 H-1510 Z" fill={shift(rail, -0.22)} light={shift(rail, 0.2)} ink={8} />
    <Corners />
  </>
);

export const Win: React.FC<{x: number; y?: number; w?: number; h?: number; sky?: string; light?: string; curtain?: string; plant?: boolean; children?: React.ReactNode}> = ({
  x, y = -900, w = 420, h = 480, sky = '#f3dca2', light = '#fff4d2', curtain, plant, children,
}) => {
  const bars = `M0 0 H${w} V${h} H0 Z M${w / 2} 0 V${h} M0 ${h * 0.4} H${w} M${w / 4} ${h * 0.4} V${h} M${w * 0.75} ${h * 0.4} V${h}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-58} y={-46} width={w + 130} height={h + 116} fill="#140a0c" opacity={0.28} />
      <Part id={`win${x}`} d={`M-44 -44 H${w + 44} V${h + 34} H-44 Z`} fill="#6a4329" light="#b07f55" ink={12} />
      <clipPath id={`pane${x + 2000}`}><rect width={w} height={h} /></clipPath>
      <linearGradient id={`glass${x + 2000}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shift(sky, -0.12)} /><stop offset="1" stopColor={light} /></linearGradient>
      <g clipPath={`url(#pane${x + 2000})`}>
        <rect width={w} height={h} fill={`url(#glass${x + 2000})`} />
        {children}
        <path d={`M${w * 0.1} ${h} L${w * 0.5} 0 H${w * 0.62} L${w * 0.22} ${h} Z M${w * 0.34} ${h} L${w * 0.74} 0 H${w * 0.78} L${w * 0.38} ${h} Z`} fill="#ffffff" opacity={0.16} />
        <path d={`M0 0 H${w} V26 H26 V${h} H0 Z`} fill={INK} opacity={0.3} />
      </g>
      <path d={bars} fill="none" stroke={INK} strokeWidth={24} /><path d={bars} fill="none" stroke="#8d5f3d" strokeWidth={11} /><path d={bars} transform="translate(-2 -2)" fill="none" stroke="#c89a6c" strokeWidth={3} />
      <Part id={`sill${x}`} d={`M-70 ${h + 26} H${w + 70} V${h + 66} H-70 Z`} fill="#7a4f32" light="#c08f62" ink={10} /><rect x={-60} y={h + 70} width={w + 120} height={20} fill="#140a0c" opacity={0.3} />
      {curtain ? (
        <>
          <Line d={`M-120 -70 H${w + 120}`} w={20} /><Line d={`M-120 -74 H${w + 120}`} w={8} color="#d9b457" />
          {[-1, 1].map((s) => (
            <g key={s} transform={s < 0 ? `translate(-104 -64)` : `translate(${w + 104} -64) scale(-1 1)`}>
              <Part id={`cur${x}${s}`} d={`M0 0 H150 C150 140 138 260 70 ${h * 0.66} C60 ${h * 0.8} 84 ${h} 96 ${h + 96} H-14 C-8 ${h * 0.6} -6 240 0 0 Z`} fill={curtain} light={shift(curtain, 0.35)} ink={10}>
                {[26, 54, 84, 114].map((f) => <path key={f} d={`M${f} 0 C${f} 160 ${f * 0.8} 260 ${f * 0.48 + 12} ${h * 0.66} C${f * 0.5 + 10} ${h * 0.85} ${f * 0.75} ${h} ${f * 0.8} ${h + 96}`} fill="none" stroke={shift(curtain, -0.45)} strokeWidth={7} opacity={0.75} />)}
              </Part>
              <path d={`M-12 ${h * 0.66 - 8} L78 ${h * 0.66 - 14} L76 ${h * 0.66 + 16} L-10 ${h * 0.66 + 18} Z`} fill="#d9b457" stroke={INK} strokeWidth={7} />
            </g>
          ))}
        </>
      ) : null}
      {plant ? (
        <g transform={`translate(${w * 0.8} ${h + 26})`}>
          {[-62, -34, -8, 20, 48].map((a, i) => <path key={a} transform={`rotate(${a} 0 -50)`} d="M0 -50 C-26 -96 -18 -140 0 -172 C18 -140 26 -96 0 -50 Z" fill={i % 2 ? '#5d7f46' : '#4a6a3a'} stroke={INK} strokeWidth={6} />)}
          <Part id={`pot${x}`} d="M-40 -58 H40 L30 0 H-30 Z" fill="#b0603c" light="#e09a70" ink={8} />
        </g>
      ) : null}
    </g>
  );
};

const SPINES = ['#7c2f28', '#3f5a56', '#8a6a35', '#33405f', '#6a4a3a', '#8e8467', '#5a2f45', '#4b5b36'];
export const Shelf: React.FC<{x: number; y?: number; w?: number; rows?: number}> = ({x, y = -930, w = 620, rows = 4}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-10} y={0} width={w + 64} height={rows * 190 + 30} fill="#140a0c" opacity={0.35} />
    <Part id={`shelf${x}`} d={`M-30 -20 H${w + 30} V${rows * 190 + 14} H-30 Z`} fill="#55341f" light="#94633f" ink={12} />
    <Part id={`top${x}`} d={`M-52 -54 H${w + 52} L${w + 34} -14 H-34 Z`} fill="#6b4429" light="#b07c50" ink={10} />
    {Array.from({length: rows}, (_, r) => {
      const items: React.ReactNode[] = [];
      let cx = 6;
      for (let i = 0; cx < w - 34; i++) {
        const k = pick(x * 0.37 + r * 31 + i * 1.7);
        if (k > 0.94 && w - cx > 130) {
          items.push(<g key={i} transform={`translate(${cx + 50} ${r * 190 + 168})`}>{[0, 1, 2].map((b) => <rect key={b} x={-46 + b * 3} y={-30 - b * 29} width={92 - b * 5} height={28} fill={SPINES[(i + b + r) % 8]} stroke={INK} strokeWidth={5} />)}</g>);
          cx += 104;
        } else if (k > 0.9 && w - cx > 100) {
          items.push(<g key={i} transform={`translate(${cx + 38} ${r * 190 + 168})`}><circle cy={-66} r={36} fill="#6f9aa0" stroke={INK} strokeWidth={6} /><path d="M-28 -84 C-12 -70 -6 -56 -22 -44 M8 -98 C26 -82 22 -62 6 -50" fill="none" stroke="#c9b684" strokeWidth={9} /><path d="M0 -30 V-12 M-24 -4 H24" stroke={INK} strokeWidth={10} /></g>);
          cx += 84;
        } else {
          const bw = 24 + Math.round(22 * pick(i * 3 + r * 7 + x));
          const bh = 104 + Math.round(50 * pick(i * 5 + r * 3 + x * 0.1));
          const c = SPINES[Math.floor(8 * pick(i * 2.3 + r * 5 + x * 0.7))];
          const lean = pick(i + r * 17 + x) > 0.93 ? 8 : 0;
          items.push(
            <g key={i} transform={`translate(${cx} ${r * 190 + 168}) rotate(${lean})`}>
              <rect x={0} y={-bh} width={bw} height={bh} fill={c} stroke={INK} strokeWidth={5} /><rect x={4} y={-bh + 4} width={6} height={bh - 8} fill={shift(c, 0.45)} opacity={0.7} /><rect x={bw - 9} y={-bh + 3} width={7} height={bh - 6} fill={INK} opacity={0.3} />
              <path d={`M3 ${-bh + 20} H${bw - 3} M3 ${-bh + 28} H${bw - 3} M3 -22 H${bw - 3}`} stroke="#dcb85f" strokeWidth={3.5} />{bw > 32 ? <rect x={9} y={-bh + 44} width={bw - 18} height={22} fill="#dcb85f" opacity={0.85} /> : null}
            </g>,
          );
          cx += bw + 3 + (lean ? 18 : 0);
        }
      }
      return (
        <g key={r}>
          <rect x={0} y={r * 190} width={w} height={168} fill="#22130d" />{items}
          <linearGradient id={`deep${x}${r}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c0506" stopOpacity="0.75" /><stop offset="0.5" stopColor="#0c0506" stopOpacity="0" /></linearGradient>
          <rect x={0} y={r * 190} width={w} height={168} fill={`url(#deep${x}${r})`} /><Part id={`b${x}${r}`} d={`M-8 ${r * 190 + 166} H${w + 8} V${r * 190 + 188} H-8 Z`} fill="#6b4429" light="#b07c50" ink={6} />
        </g>
      );
    })}
  </g>
);

/** A gilded picture frame on the wall. `x`, `y` is its upper left corner. */
export const Frame: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode}> = ({x, y, w, h, children}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${w / 2} -70 L20 -18 M${w / 2} -70 L${w - 20} -18`} stroke={INK} strokeWidth={5} /><circle cx={w / 2} cy={-70} r={9} fill="#d9b457" stroke={INK} strokeWidth={4} />
    <rect x={-16} y={-8} width={w + 56} height={h + 50} fill="#140a0c" opacity={0.3} />
    <Part id={`fr${x}`} d={`M-30 -30 H${w + 30} V${h + 30} H-30 Z`} fill="#b08a3e" light="#f2d88c" ink={10} /><rect x={-12} y={-12} width={w + 24} height={h + 24} fill="none" stroke="#6d4f1c" strokeWidth={8} />
    <clipPath id={`frc${x + 2000}`}><rect width={w} height={h} /></clipPath><g clipPath={`url(#frc${x + 2000})`}><rect width={w} height={h} fill="#cdbd94" />{children}</g><rect width={w} height={h} fill="none" stroke={INK} strokeWidth={6} />
  </g>
);

/** A small painted landscape for a frame. */
export const Landscape: React.FC<{w: number; h: number}> = ({w, h}) => (
  <><rect width={w} height={h * 0.6} fill="#a8bfb4" /><circle cx={w * 0.7} cy={h * 0.25} r={h * 0.09} fill="#f6e3a8" /><path d={`M0 ${h * 0.6} L${w * 0.3} ${h * 0.25} L${w * 0.55} ${h * 0.6} L${w * 0.75} ${h * 0.4} L${w} ${h * 0.6} V${h} H0 Z`} fill="#5f7a5a" /><path d={`M0 ${h * 0.72} C${w * 0.3} ${h * 0.62} ${w * 0.6} ${h * 0.82} ${w} ${h * 0.7} V${h} H0 Z`} fill="#8a9a58" /></>
);

// Outdoors ------------------------------------------------------------------------------------------------------------------

const CLOUD = 'M-190 34 C-226 -6 -186 -58 -138 -50 C-130 -104 -56 -116 -24 -78 C8 -120 88 -112 98 -62 C150 -78 206 -34 184 10 C204 30 180 44 160 40 H-160 C-176 42 -186 40 -190 34 Z';

export const Sky: React.FC<{top?: string; low?: string; sun?: [number, number]; calm?: boolean; children?: React.ReactNode}> = ({top = '#7fa9b4', low = '#f6e4b4', sun, calm, children}) => (
  <>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shift(top, -0.12)} /><stop offset="0.35" stopColor={top} /><stop offset="0.82" stopColor={low} /></linearGradient>
    <path d={full} fill="url(#sky)" />
    {sun ? (
      <>
        <radialGradient id="sun"><stop offset="0" stopColor="#fff6d0" stopOpacity="0.95" /><stop offset="0.25" stopColor="#ffe9a8" stopOpacity="0.55" /><stop offset="1" stopColor="#ffe9a8" stopOpacity="0" /></radialGradient>
        <circle cx={sun[0]} cy={sun[1]} r={560} fill="url(#sun)" /><circle cx={sun[0]} cy={sun[1]} r={82} fill="#fff8dc" />
        {Array.from({length: 14}, (_, i) => <path key={i} transform={`translate(${sun[0]} ${sun[1]}) rotate(${i * 25.7 + 6})`} d="M-12 120 L-34 620 H34 L12 120 Z" fill="#fff2c4" opacity={0.08} />)}
      </>
    ) : null}
    {[[-1080, -880, 1.3], [-330, -980, 0.95], [420, -800, 1.1], [1150, -930, 1.45], [80, -640, 0.6], [-760, -620, 0.65]].map(([x, y, s], i) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${i % 2 ? -s : s} ${s})`}>
        <clipPath id={`cl${i}`}><path d={CLOUD} /></clipPath>
        <path d={CLOUD} fill={shift(low, 0.55)} opacity={0.92} /><g clipPath={`url(#cl${i})`}><path d={CLOUD} transform="translate(16 40)" fill={shift(top, 0.28)} opacity={0.6} /><path d={CLOUD} transform="translate(30 74)" fill={shift(top, 0.05)} opacity={0.4} /></g>
      </g>
    ))}
    {calm ? null : [[-620, -760], [-540, -800], [-480, -748], [620, -690], [690, -720]].map(([x, y]) => <path key={x} d={`M${x - 26} ${y - 8} C${x - 14} ${y - 22} ${x - 4} ${y - 14} ${x} ${y} C${x + 4} ${y - 14} ${x + 14} ${y - 22} ${x + 26} ${y - 8}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.7} />)}
    <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={low} stopOpacity="0" /><stop offset="1" stopColor={low} stopOpacity="0.75" /></linearGradient>
    {children}
  </>
);

/** A crown of leaves on a trunk. */
export const Tree: React.FC<{x: number; h?: number; color?: string}> = ({x, h = 300, color = '#587a46'}) => (
  <g transform={`translate(${x} 0) scale(${h / 300})`}>
    <Part id={`tr${x}`} d="M-18 0 C-12 -60 -14 -100 -10 -150 H12 C14 -100 14 -60 22 0 Z" fill="#6d4c32" light="#a67c56" ink={9} />
    <Part id={`cr${x}`} d="M-128 -130 C-168 -180 -130 -240 -84 -232 C-72 -300 16 -320 44 -268 C104 -282 148 -222 120 -176 C146 -130 90 -92 52 -112 C20 -84 -34 -84 -56 -110 C-86 -96 -116 -104 -128 -130 Z" fill={color} light={shift(color, 0.35)} ink={9}>
      {[[-70, -190], [0, -230], [60, -180], [-10, -150], [84, -220]].map(([a, b]) => <path key={a} d={`M${a - 30} ${b} C${a - 18} ${b - 26} ${a + 18} ${b - 26} ${a + 30} ${b}`} fill="none" stroke={shift(color, 0.4)} strokeWidth={7} strokeLinecap="round" opacity={0.7} />)}
    </Part>
  </g>
);

export const Hills: React.FC<{color?: string}> = ({color = '#5f7f55'}) => (
  <>
    <path d="M-1500 0 V-330 C-1260 -420 -1120 -400 -960 -520 C-820 -640 -720 -760 -600 -764 C-500 -760 -440 -640 -320 -560 C-120 -440 60 -470 260 -400 C560 -340 900 -450 1500 -380 V0 Z" fill={shift(color, 0.38)} opacity={0.75} />
    <path d="M-700 -712 C-660 -640 -690 -560 -740 -480 M-590 -760 C-560 -660 -570 -560 -540 -460 M-500 -716 C-460 -640 -420 -580 -360 -520" fill="none" stroke={shift(color, 0.1)} strokeWidth={9} opacity={0.5} />
    <path d="M-1500 0 V-250 C-1200 -360 -900 -300 -620 -330 C-260 -380 100 -260 460 -320 C860 -390 1200 -270 1500 -330 V0 Z" fill={shift(color, 0.12)} stroke={INK} strokeOpacity={0.55} strokeWidth={7} />
    {Array.from({length: 34}, (_, i) => { const x = -1480 + i * 90; const y = -292 - 34 * Math.sin(i * 0.8 + 1); return <ellipse key={i} cx={x} cy={y} rx={50 + 22 * pick(i)} ry={34 + 18 * pick(i + 3)} fill={shift(color, i % 3 ? -0.12 : 0.02)} stroke={INK} strokeOpacity={0.4} strokeWidth={5} />; })}
    <rect x={-1500} y={-520} width={3000} height={300} fill="url(#haze)" />
    <Part id="near" d="M-1520 0 V-170 C-1180 -260 -800 -170 -420 -210 C0 -250 420 -150 860 -210 C1120 -250 1340 -190 1520 -220 V0 Z" fill={color} light={shift(color, 0.35)} ink={8} />
    {Array.from({length: 46}, (_, i) => { const x = -1480 + i * 66; const y = -60 - 90 * pick(i); return <path key={i} d={`M${x} ${y} l-8 -24 M${x + 6} ${y} l2 -30 M${x + 12} ${y} l11 -22`} stroke={shift(color, -0.35)} strokeWidth={5} strokeLinecap="round" />; })}
  </>
);

/** A coconut palm with feathered leaves. */
export const Palm: React.FC<{x: number; h?: number}> = ({x, h = 600}) => {
  const trunk = `M0 0 C26 ${-h * 0.35} -18 ${-h * 0.7} 30 ${-h}`;
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={trunk} stroke={INK} strokeWidth={50} fill="none" strokeLinecap="round" /><path d={trunk} stroke="#8d6a46" strokeWidth={34} fill="none" strokeLinecap="round" /><path d={trunk} transform="translate(7 0)" stroke="#c39c6e" strokeWidth={8} fill="none" opacity={0.8} />
      {Array.from({length: 13}, (_, i) => { const k = (i + 0.5) / 13; const bx = 78 * k * (1 - k) * (1 - k) - 54 * k * k * (1 - k) + 30 * k ** 3; return <path key={i} d={`M${bx - 18} ${-h * k} q18 13 36 0`} fill="none" stroke={INK} strokeWidth={5} opacity={0.65} />; })}
      {[176, -166, -142, -118, -62, -40, -14, 10].map((a, f) => (
        <g key={a} transform={`translate(30 ${-h}) rotate(${a})`}>
          {Array.from({length: 13}, (_, i) => {
            const k = (i + 1) / 13.5;
            const [px, py] = [300 * k, -74 * 4 * k * (1 - k) + 40 * k * k];
            const l = 84 * Math.sin(Math.PI * (0.16 + 0.78 * k));
            return [-1, 1].map((s) => <path key={`${i}${s}`} transform={`translate(${px} ${py}) rotate(${s * 62 + 14})`} d={`M0 -5 C${l * 0.5} -13 ${l * 0.8} -6 ${l} 2 C${l * 0.7} 8 ${l * 0.4} 10 0 6 Z`} fill={(f + i) % 3 ? '#5c8145' : '#476a36'} stroke={INK} strokeWidth={4} />);
          })}
          <path d="M0 0 C100 -92 210 -46 300 40" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d="M0 0 C100 -92 210 -46 300 40" fill="none" stroke="#8fae5e" strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
      {[[10, 14], [44, 20], [28, 40]].map(([cx, cy]) => <g key={cx} transform={`translate(${cx} ${-h + cy})`}><circle r={21} fill="#7a5632" stroke={INK} strokeWidth={7} /><circle cx={6} cy={-7} r={6} fill="#c39c6e" /></g>)}
    </g>
  );
};

export const Sea: React.FC<{y?: number; sun?: number; boats?: boolean}> = ({y = -330, sun, boats = true}) => (
  <>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9cc0bb" /><stop offset="0.3" stopColor="#5f959c" /><stop offset="1" stopColor="#35636f" /></linearGradient>
    <path d={`M-1500 ${y} H1500 V0 H-1500 Z`} fill="url(#sea)" /><Line d={`M-1500 ${y} H1500`} w={6} color="#2c4e58" />
    {Array.from({length: 70}, (_, i) => { const k = pick(i + 3); const yy = y + 14 + k * k * (-y - 20); const l = 24 + 90 * k; return <path key={i} d={`M${-1480 + 2900 * pick(i)} ${yy} q${l / 4} ${-5 - 7 * k} ${l / 2} 0 t${l / 2} 0`} fill="none" stroke={i % 3 ? '#cfe6dd' : '#2f5c68'} strokeWidth={3 + 4 * k} strokeLinecap="round" opacity={0.75} />; })}
    {sun === undefined ? null : Array.from({length: 16}, (_, i) => <rect key={i} x={sun - 70 + 30 * (pick(i) - 0.5) - i * 4} y={y + 8 + i * i * 1.1} width={140 + i * 8} height={4 + i * 0.5} rx={3} fill="#fff0bd" opacity={0.7 - i * 0.03} />)}
    {boats ? [[-640, 26, 0.7], [560, 14, 0.5], [960, 46, 0.9]].map(([x, d, s]) => <g key={x} transform={`translate(${x} ${y + d}) scale(${s})`}><path d="M-90 0 C-60 26 60 26 96 -4 C60 8 -50 8 -90 0 Z" fill="#5b3a26" stroke={INK} strokeWidth={7} /><path d="M0 4 V-150" stroke={INK} strokeWidth={8} /><path d="M6 -148 C70 -110 80 -60 74 -20 H6 Z" fill="#f0e2bd" stroke={INK} strokeWidth={7} /><path d="M-80 22 H80" stroke="#3a261c" strokeWidth={6} /></g>) : null}
  </>
);

/** A row of town houses behind a street: shutters, iron balconies, awnings and laundry. */
export const Houses: React.FC<{colors?: string[]; roof?: string}> = ({colors = ['#d2ad78', '#bf8a68', '#dcc79c', '#a98a72', '#c9b288'], roof = '#8a4a38'}) => (
  <>
    {Array.from({length: 8}, (_, i) => {
      const x = -1520 + i * 385;
      const h = 640 + ((i * 97) % 190);
      const c = colors[i % colors.length];
      return (
        <g key={i}>
          <Part id={`house${i}`} d={`M${x} 0 V${-h} H${x + 372} V0 Z`} fill={c} light={shift(c, 0.4)} ink={10} shade={0.35}>
            {Array.from({length: 12}, (_, k) => <rect key={k} x={x + 20 + 320 * pick(i * 13 + k)} y={-h + 30 + (h - 60) * pick(i * 7 + k)} width={34} height={14} fill={shift(c, -0.22)} opacity={0.5} />)}
            <rect x={x} y={-h} width={372} height={40} fill={INK} opacity={0.22} /><path d={`M${x} ${-196} H${x + 372}`} stroke={shift(c, -0.4)} strokeWidth={12} /><rect x={x} y={-190} width={372} height={190} fill={shift(c, -0.22)} opacity={0.6} />
          </Part>
          <Part id={`roof${i}`} d={`M${x - 18} ${-h} L${x + 40} ${-h - 90} H${x + 332} L${x + 390} ${-h} Z`} fill={roof} light={shift(roof, 0.3)} ink={9}>{Array.from({length: 18}, (_, k) => <path key={k} d={`M${x + k * 22} ${-h} V${-h - 90}`} stroke={shift(roof, -0.35)} strokeWidth={5} />)}</Part>
          <Part id={`chim${i}`} d={`M${x + 250} ${-h - 70} V${-h - 150} H${x + 296} V${-h - 70} Z`} fill="#8f5c48" light="#c98f75" ink={8} />
          {[0, 1].map((r) => [0, 1, 2].map((q) => {
            const [wx, wy] = [x + 46 + q * 106, -h + 70 + r * 190];
            const lit = pick(i * 9 + r * 3 + q) > 0.7;
            return (
              <g key={`${r}${q}`}>
                <path d={`M${wx - 8} ${wy + 8} C${wx + 10} ${wy - 24} ${wx + 62} ${wy - 24} ${wx + 80} ${wy + 8} V${wy + 124} H${wx - 8} Z`} fill={shift(c, 0.3)} stroke={INK} strokeWidth={6} /><rect x={wx} y={wy} width={72} height={118} fill={lit ? '#f3d68c' : '#3f4a52'} stroke={INK} strokeWidth={6} /><path d={`M${wx + 36} ${wy} v118 M${wx} ${wy + 44} h72`} stroke="#e7d4a8" strokeWidth={6} /><path d={`M${wx + 6} ${wy + 100} L${wx + 30} ${wy + 10}`} stroke="#fff" strokeWidth={7} opacity={0.25} />
                {[-24, 74].map((s) => <g key={s}><rect x={wx + s} y={wy} width={22} height={118} fill="#4f6b58" stroke={INK} strokeWidth={5} /><path d={`M${wx + s + 4} ${wy + 18} h14 m-14 18 h14 m-14 18 h14 m-14 18 h14 m-14 18 h14`} stroke={INK} strokeWidth={3} opacity={0.6} /></g>)}
                <path d={`M${wx - 30} ${wy + 128} H${wx + 102} M${wx - 30} ${wy + 92} H${wx + 102} ${Array.from({length: 9}, (_, k) => `M${wx - 28 + k * 16} ${wy + 92} V${wy + 128}`).join(' ')}`} stroke={INK} strokeWidth={5} />
              </g>
            );
          }))}
          <Part id={`door${i}`} d={`M${x + 140} 0 V-150 C${x + 150} -182 ${x + 222} -182 ${x + 232} -150 V0 Z`} fill="#5c3a28" light="#94633f" ink={8} /><circle cx={x + 214} cy={-74} r={6} fill="#d9b457" />
          {i % 2 ? <g><Part id={`awn${i}`} d={`M${x + 10} -176 H${x + 128} L${x + 140} -122 H${x - 2} Z`} fill="#b5453a" light="#e08878" ink={7} />{[0, 1, 2].map((k) => <path key={k} d={`M${x + 26 + k * 36} -176 l-6 54 h18 l2 -54 Z`} fill="#f3e6c6" />)}</g> : <g><rect x={x + 260} y={-150} width={84} height={92} fill="#3f4a52" stroke={INK} strokeWidth={7} /><path d={`M${x + 260} -104 h84`} stroke="#e7d4a8" strokeWidth={6} /></g>}
        </g>
      );
    })}
  </>
);

/** Rows of tall sugar cane. `seed` changes the pattern. */
export const Cane: React.FC<{n?: number; seed?: number; h?: number}> = ({n = 34, seed = 0, h = 560}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const x = -1500 + (i * 3000) / n + 40 * pick(i + seed * 50);
      const tall = h + 150 * pick(i * 3 + seed * 20);
      const c = shift('#8fa04a', (pick(i + seed) - 0.5) * 0.4);
      const stem = `M0 0 C8 ${-tall * 0.4} -10 ${-tall * 0.7} 4 ${-tall}`;
      return (
        <g key={i} transform={`translate(${x} 0)`}>
          <path d={stem} stroke={INK} strokeWidth={25} fill="none" /><path d={stem} stroke={c} strokeWidth={15} fill="none" /><path d={stem} transform="translate(4 0)" stroke={shift(c, 0.4)} strokeWidth={4} fill="none" />
          {Array.from({length: 7}, (_, k) => <path key={k} d={`M-8 ${-tall * (k + 0.6) / 8} h16`} stroke={INK} strokeWidth={4} opacity={0.7} />)}
          {[0.3, 0.44, 0.58, 0.72, 0.86, 1].map((k, j) => (
            <g key={k} transform={`translate(2 ${-tall * k}) scale(${(j + i) % 2 ? -1 : 1} 1) rotate(${-8 + 22 * pick(i * 6 + j)})`}>
              <path d="M0 0 C40 -110 120 -146 196 -84 C130 -100 64 -48 0 20 Z" fill={j % 2 ? shift(c, -0.28) : c} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M6 4 C50 -70 110 -106 176 -88" fill="none" stroke={shift(c, 0.45)} strokeWidth={4} />
            </g>
          ))}
        </g>
      );
    })}
  </>
);

// Floors ---------------------------------------------------------------------------------------------------------------------

/** Light at the back, darker toward the viewer. */
const FloorFade: React.FC = () => (
  <><linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#140a0c" stopOpacity="0.5" /><stop offset="0.12" stopColor="#140a0c" stopOpacity="0" /><stop offset="0.5" stopColor="#140a0c" stopOpacity="0.05" /><stop offset="1" stopColor="#140a0c" stopOpacity="0.5" /></linearGradient><rect x={-1500} width={3000} height={1600} fill="url(#near)" /></>
);

export const Planks: React.FC<{color?: string}> = ({color = '#8a5a3b'}) => {
  const dark = shift(color, -0.5);
  return (
    <>
      <rect x={-1500} width={3000} height={1600} fill={color} />
      {Array.from({length: 16}, (_, r) => {
        const cuts = [-1500, -1500 + 420 + 500 * pick(r), -300 + 600 * pick(r + 30), 600 + 560 * pick(r + 60), 1500];
        return cuts.slice(1).map((end, k) => {
          const c = shift(color, (pick(r * 5 + k) - 0.5) * 0.34);
          const x = cuts[k];
          return (
            <g key={`${r}${k}`}>
              <rect x={x} y={r * 100} width={end - x} height={100} fill={c} />
              {[18, 38, 60, 82].map((g) => <path key={g} d={`M${x} ${r * 100 + g} C${x + (end - x) * 0.3} ${r * 100 + g + 12 * (pick(g + r) - 0.5)} ${x + (end - x) * 0.7} ${r * 100 + g + 12 * (pick(g + k) - 0.5)} ${end} ${r * 100 + g}`} fill="none" stroke={dark} strokeOpacity={0.16 + 0.22 * pick(g + r + k)} strokeWidth={4} />)}
              <path d={`M${x} ${r * 100 + 6} H${end}`} stroke={shift(color, 0.4)} strokeOpacity={0.35} strokeWidth={5} /><path d={`M${end} ${r * 100} v100`} stroke={INK} strokeWidth={6} opacity={0.8} />
              {[x + 18, end - 18].map((n) => <g key={n}><circle cx={n} cy={r * 100 + 26} r={5} fill={INK} /><circle cx={n} cy={r * 100 + 74} r={5} fill={INK} /></g>)}
            </g>
          );
        });
      })}
      {Array.from({length: 17}, (_, i) => <Line key={i} d={`M-1500 ${i * 100} H1500`} w={6} color={shift(color, -0.66)} />)}
      <FloorFade />
    </>
  );
};

export const Tiles: React.FC<{a?: string; b?: string}> = ({a = '#cdb88e', b = '#8f6f54'}) => (
  <>
    <rect x={-1500} width={3000} height={1600} fill={a} />
    {Array.from({length: 120}, (_, i) => {
      const [x, y] = [-1500 + (i % 15) * 200, Math.floor(i / 15) * 200];
      const odd = (Math.floor(i / 15) + i) % 2;
      const c = shift(odd ? b : a, (pick(i) - 0.5) * 0.14);
      const m = odd ? shift(b, 0.35) : shift(a, -0.28);
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect width={200} height={200} fill={c} /><path d="M100 26 L174 100 L100 174 L26 100 Z" fill="none" stroke={m} strokeWidth={11} opacity={0.75} /><path d="M100 66 L134 100 L100 134 L66 100 Z" fill={m} opacity={0.75} />
          <path d="M0 46 C30 46 46 30 46 0 M154 0 C154 30 170 46 200 46 M200 154 C170 154 154 170 154 200 M46 200 C46 170 30 154 0 154" fill="none" stroke={m} strokeWidth={10} opacity={0.75} />
          {pick(i + 200) > 0.86 ? <path d="M20 30 L70 84 L60 120 L110 180" fill="none" stroke={INK} strokeWidth={4} opacity={0.55} /> : null}
        </g>
      );
    })}
    {Array.from({length: 16}, (_, i) => <path key={i} d={`M${-1500 + i * 200} 0 V1600`} stroke={INK} strokeWidth={6} opacity={0.8} />)}{Array.from({length: 9}, (_, i) => <path key={i} d={`M-1500 ${i * 200} H1500`} stroke={INK} strokeWidth={7} opacity={0.8} />)}
    <FloorFade />
  </>
);

export const Ground: React.FC<{color?: string; grass?: string | null}> = ({color = '#b7945f', grass = '#7c9150'}) => (
  <>
    <rect x={-1500} width={3000} height={1600} fill={color} />
    {Array.from({length: 34}, (_, i) => <ellipse key={i} cx={-1500 + 3000 * pick(i)} cy={1600 * pick(i + 50)} rx={120 + 240 * pick(i + 4)} ry={22 + 60 * pick(i + 9)} fill={shift(color, i % 2 ? -0.2 : 0.2)} opacity={0.4} />)}
    {[470, 640].map((y) => <path key={y} d={`M-1500 ${y} C-700 ${y - 34} 300 ${y + 40} 1500 ${y - 10}`} fill="none" stroke={shift(color, -0.3)} strokeWidth={26} opacity={0.35} />)}
    {Array.from({length: 80}, (_, i) => { const [x, y, s] = [-1480 + 2960 * pick(i + 7), 20 + 1560 * pick(i + 90), 8 + 18 * pick(i + 3)]; return <g key={i} transform={`translate(${x} ${y})`}><ellipse cx={-4} cy={5} rx={s + 4} ry={s * 0.6} fill={INK} opacity={0.3} /><ellipse rx={s} ry={s * 0.6} fill={shift(color, 0.25 - 0.5 * pick(i))} stroke={INK} strokeWidth={3} strokeOpacity={0.7} /></g>; })}
    {grass ? Array.from({length: 90}, (_, i) => { const [x, y] = [-1480 + 2960 * pick(i + 17), 8 + (i % 3 ? 120 : 1500) * pick(i + 33)]; const c = shift(grass, (pick(i) - 0.5) * 0.5); return <path key={i} transform={`translate(${x} ${y})`} d="M-22 0 C-24 -24 -32 -36 -42 -48 C-24 -42 -12 -26 -8 -6 C-8 -36 -4 -54 4 -74 C10 -50 10 -28 8 -6 C14 -26 26 -40 42 -46 C32 -32 24 -20 22 0 Z" fill={c} stroke={INK} strokeWidth={4} />; }) : null}
    <FloorFade />
  </>
);

/** Street paving stones. */
export const Cobbles: React.FC<{color?: string}> = ({color = '#9d9384'}) => (
  <>
    <rect x={-1500} width={3000} height={1600} fill={shift(color, -0.5)} />
    {Array.from({length: 26}, (_, r) => Array.from({length: 28}, (_, k) => { const c = shift(color, (pick(r * 31 + k) - 0.5) * 0.4); const x = -1520 + k * 110 + (r % 2) * 55; return <g key={`${r}${k}`}><rect x={x} y={r * 62 + 4} width={102} height={54} rx={20} fill={c} /><rect x={x + 10} y={r * 62 + 8} width={74} height={10} rx={5} fill={shift(c, 0.4)} opacity={0.6} /></g>; }))}
    <FloorFade />
  </>
);

/** A woven rug on the floor. Place it with the camera side at `z`. */
export const Rug: React.FC<{x: number; z: number; w?: number; color?: string}> = ({x, z, w = 2.6, color = '#8a2f2a'}) => (
  <Drawing still box={[-800, 0, 1600, 560]} unit={w / 1600} position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]} sharpness={1} grain={[0.35, 60, 60]}>
    <rect x={-780} y={10} width={1560} height={540} fill={color} stroke={INK} strokeWidth={10} /><rect x={-730} y={50} width={1460} height={460} fill="none" stroke="#d9b457" strokeWidth={14} /><rect x={-690} y={84} width={1380} height={392} fill={shift(color, -0.35)} />
    {Array.from({length: 7}, (_, i) => <g key={i} transform={`translate(${-588 + i * 196} 280)`}><path d="M0 -150 L80 0 L0 150 L-80 0 Z" fill={i % 2 ? '#c9a653' : '#3f5a56'} stroke="#efe3c4" strokeWidth={8} /><path d="M0 -70 L38 0 L0 70 L-38 0 Z" fill={color} /></g>)}
    {Array.from({length: 40}, (_, i) => <path key={i} d={`M-780 ${18 + i * 13.6} h-18 M780 ${18 + i * 13.6} h18`} stroke="#efe3c4" strokeWidth={6} />)}
  </Drawing>
);
