import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useId} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {BackSide} from 'three';
import {IdPrefix, INK, InkDefs, Line, Part} from '../characters/ink';
import {Drawing} from './Drawing';

// 3D sets for drawn characters: a drawn back wall or landscape, a drawn floor, solid boxes and a slow camera.
// Meters in the scene. Back drawings use their own units: x from -1500 to 1500, y from -1100 (top) to 0 (floor).

const GLOW = {
  day: 'radial-gradient(ellipse at 55% 38%, rgba(255,214,140,0.18) 0%, rgba(40,16,24,0) 48%, rgba(30,10,22,0.5) 100%)',
  dusk: 'radial-gradient(ellipse at 50% 40%, rgba(255,170,90,0.2) 0%, rgba(60,20,30,0.12) 50%, rgba(20,8,26,0.66) 100%)',
  night: 'radial-gradient(ellipse at 50% 42%, rgba(255,190,100,0.2) 0%, rgba(14,14,40,0.36) 48%, rgba(6,5,18,0.82) 100%)',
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
  glow?: keyof typeof GLOW;
  /** Labels and drawings on top of the picture, laid out at 1920x1080. */
  over?: React.ReactNode;
  children?: React.ReactNode;
}> = ({back, floor, far = 1.5, unit = 0.0026, x = [-0.3, 0.3], z = [4.2, 3.9], aim, glow = 'day', over, children}) => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const at = (m: Move) => interpolate(frame, [0, durationInFrames], m, {easing: Easing.inOut(Easing.sin), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: '#2a1a14'}}>
      <ThreeCanvas width={width} height={height} flat camera={{fov: 32, position: [0, 1, 4]}}>
        <Camera x={at(x)} z={at(z)} aim={aim ? at(aim) : at(x) * 0.25} />
        <ambientLight intensity={1.9} />
        <directionalLight position={[3, 4, 3]} intensity={1.8} color="#fff0d0" />
        <Drawing box={[-1500, -1100, 3000, 1100]} unit={unit} position={[0, 0, -far]}>{back}</Drawing>
        <Drawing box={[-1500, 0, 3000, 1600]} unit={unit} position={[0, 0, -far]} rotation={[-Math.PI / 2, 0, 0]} sharpness={1.5}>{floor}</Drawing>
        {children}
      </ThreeCanvas>
      <AbsoluteFill style={{background: GLOW[glow]}} />
      {over ? (
        <AbsoluteFill>
          <svg viewBox="0 0 1920 1080" width="100%" height="100%"><InkDefs /><IdPrefix.Provider value={useId()}>{over}</IdPrefix.Provider></svg>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/** A solid box with an ink outline. `at` is its center. */
export const Box: React.FC<{at: [number, number, number]; size: [number, number, number]; color: string}> = ({at, size, color}) => (
  <group position={at}>
    <mesh><boxGeometry args={size} /><meshLambertMaterial color={color} /></mesh>
    <mesh><boxGeometry args={[size[0] + 0.022, size[1] + 0.022, size[2] + 0.022]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
  </group>
);

/** A table with a closed front or four legs. `top` is the height of the top. */
export const Table: React.FC<{x: number; z: number; w: number; top: number; d?: number; color?: string; closed?: boolean}> = ({x, z, w, top, d = 0.45, color = '#8a5a38', closed}) => (
  <>
    <Box at={[x, top - 0.025, z]} size={[w, 0.05, d]} color={color} />
    {closed ? <Box at={[x, (top - 0.06) / 2, z]} size={[w - 0.08, top - 0.07, d - 0.06]} color={color} />
      : [-1, 1].map((s) => <Box key={s} at={[x + s * (w / 2 - 0.07), (top - 0.06) / 2, z]} size={[0.06, top - 0.07, d - 0.1]} color="#5f3b25" />)}
  </>
);

/** A drawing that stands on the floor like a stage flat. (0, 0) is its foot. */
export const Flat: React.FC<{at: [number, number, number]; box: [number, number, number, number]; unit?: number; order?: number; sharpness?: number; children: React.ReactNode}> = ({at, box, unit = 0.0017, order = 1, sharpness = 1.5, children}) => (
  <Drawing box={box} unit={unit} position={at} order={order} sharpness={sharpness}>{children}</Drawing>
);

// Walls ------------------------------------------------------------------------------------------------------------

const full = 'M-1500 -1100 H1500 V0 H-1500 Z';

export const Boards: React.FC<{color?: string; dark?: string; children?: React.ReactNode}> = ({color = '#8d6246', dark = '#5a3826', children}) => (
  <>
    <path d={full} fill={color} />
    {Array.from({length: 25}, (_, i) => <Line key={i} d={`M${-1500 + i * 125} -1100 V0`} w={i % 2 ? 4 : 6} color={dark} />)}
    <path d={full} fill="url(#shade)" opacity={0.55} />
    {children}
    <rect x={-1500} y={-40} width={3000} height={40} fill={dark} stroke={INK} strokeWidth={8} />
  </>
);

export const Plaster: React.FC<{color?: string; rail?: string; children?: React.ReactNode}> = ({color = '#b9a27a', rail = '#6b4a34', children}) => (
  <>
    <path d={full} fill={color} />
    <path d={full} fill="url(#shade)" opacity={0.5} />
    {children}
    <path d="M-1500 -300 H1500 V0 H-1500 Z" fill={rail} stroke={INK} strokeWidth={8} />
    {Array.from({length: 16}, (_, i) => <rect key={i} x={-1480 + i * 188} y={-262} width={160} height={212} fill="none" stroke={INK} strokeOpacity={0.55} strokeWidth={5} />)}
  </>
);

export const Win: React.FC<{x: number; y?: number; w?: number; h?: number; sky?: string; light?: string; children?: React.ReactNode}> = ({x, y = -930, w = 420, h = 480, sky = '#f3dca2', light = '#fff4d2', children}) => (
  <g transform={`translate(${x} ${y})`}>
    <Part id={`win${x}`} d={`M-28 -28 H${w + 28} V${h + 28} H-28 Z`} fill="#5b3a27" light="#9a6b48" ink={12} />
    <clipPath id={`pane${x + 2000}`}><rect width={w} height={h} /></clipPath>
    <g clipPath={`url(#pane${x + 2000})`}><rect width={w} height={h} fill={sky} /><rect width={w} height={h * 0.45} fill={light} opacity={0.6} />{children}</g>
    <path d={`M0 0 H${w} V${h} H0 Z M${w / 2} 0 V${h} M0 ${h * 0.42} H${w}`} fill="none" stroke={INK} strokeWidth={22} />
    <path d={`M0 0 H${w} V${h} H0 Z M${w / 2} 0 V${h} M0 ${h * 0.42} H${w}`} fill="none" stroke="#7d5336" strokeWidth={9} />
  </g>
);

const SPINES = ['#7c2f28', '#3f5a56', '#8a6a35', '#33405f', '#6a4a3a', '#8e8467'];
export const Shelf: React.FC<{x: number; y?: number; w?: number; rows?: number}> = ({x, y = -960, w = 620, rows = 4}) => (
  <g transform={`translate(${x} ${y})`}>
    <Part id={`shelf${x}`} d={`M-20 -24 H${w + 20} V${rows * 190 + 10} H-20 Z`} fill="#4c2f20" light="#7d5237" ink={12} />
    {Array.from({length: rows}, (_, r) => (
      <g key={r}>
        <rect x={0} y={r * 190} width={w} height={168} fill="#2a1811" />
        {Array.from({length: Math.floor(w / 44)}, (_, i) => {
          const h = 112 + ((i * 37 + r * 53) % 44);
          return <rect key={i} x={5 + i * 44} y={r * 190 + 168 - h} width={35} height={h} fill={SPINES[(i * 5 + r * 3) % 6]} stroke={INK} strokeWidth={6} />;
        })}
      </g>
    ))}
  </g>
);

// Outdoors ---------------------------------------------------------------------------------------------------------

export const Sky: React.FC<{top?: string; low?: string; sun?: [number, number]; children?: React.ReactNode}> = ({top = '#8fb6b8', low = '#f4e2b0', sun, children}) => (
  <>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="0.85" stopColor={low} /></linearGradient>
    <path d={full} fill="url(#sky)" />
    {sun ? <><circle cx={sun[0]} cy={sun[1]} r={170} fill="#fff2c4" opacity={0.35} /><circle cx={sun[0]} cy={sun[1]} r={92} fill="#fff2c4" /></> : null}
    {[[-980, -900, 1.2], [-120, -980, 0.9], [760, -860, 1.3]].map(([x, y, s]) => (
      <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M-170 30 C-190 -20 -110 -50 -74 -24 C-40 -76 46 -72 66 -20 C116 -44 180 -14 164 30 Z" fill="#fff8e2" opacity={0.75} />
    ))}
    {children}
  </>
);

export const Hills: React.FC<{color?: string; light?: string}> = ({color = '#5f7a58', light = '#94ab7c'}) => (
  <Part id="hills" d="M-1520 0 V-260 C-1300 -330 -1180 -300 -1000 -380 C-820 -480 -700 -640 -540 -650 C-400 -640 -330 -520 -180 -430 C60 -330 260 -360 520 -290 C840 -240 1120 -330 1520 -280 V0 Z" fill={color} light={light} ink={9} />
);

export const Palm: React.FC<{x: number; h?: number}> = ({x, h = 560}) => (
  <g transform={`translate(${x} 0)`}>
    <path d={`M0 0 C20 ${-h * 0.4} -14 ${-h * 0.7} 26 ${-h}`} stroke={INK} strokeWidth={44} fill="none" strokeLinecap="round" />
    <path d={`M0 0 C20 ${-h * 0.4} -14 ${-h * 0.7} 26 ${-h}`} stroke="#86623f" strokeWidth={28} fill="none" strokeLinecap="round" />
    {[-158, -128, -62, -26, 8, 172].map((a) => (
      <g key={a} transform={`translate(26 ${-h}) rotate(${a})`}><path d="M0 0 C70 -62 190 -56 262 26 C180 -2 90 6 0 14 Z" fill="#54713f" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><Line d="M10 2 C90 -26 180 -20 240 14" w={4} /></g>
    ))}
  </g>
);

export const Sea: React.FC<{y?: number}> = ({y = -330}) => (
  <>
    <path d={`M-1500 ${y} H1500 V0 H-1500 Z`} fill="#5f8f95" stroke={INK} strokeWidth={8} />
    {Array.from({length: 24}, (_, i) => <Line key={i} d={`M${-1460 + ((i * 431) % 2860)} ${y + 34 + (i % 6) * 48} h${70 + (i % 4) * 34}`} w={6} color="#cfe3dc" />)}
  </>
);

/** A row of town houses behind a street. */
export const Houses: React.FC<{colors?: string[]; roof?: string}> = ({colors = ['#c9a878', '#b98d6a', '#d3c19a', '#a98a72', '#c4b08c'], roof = '#7d4434'}) => (
  <>
    {Array.from({length: 8}, (_, i) => {
      const x = -1520 + i * 385;
      const h = 620 + ((i * 97) % 190);
      return (
        <g key={i}>
          <Part id={`house${i}`} d={`M${x} 0 V${-h} H${x + 372} V0 Z`} fill={colors[i % colors.length]} light="#f2e2bd" ink={10} shade={0.35} />
          <Part id={`roof${i}`} d={`M${x - 14} ${-h} L${x + 40} ${-h - 84} H${x + 332} L${x + 386} ${-h} Z`} fill={roof} light="#b87a63" ink={9} />
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
            <g key={`${r}${c}`}><rect x={x + 42 + c * 106} y={-h + 60 + r * 180} width={72} height={116} fill="#4d4a4c" stroke={INK} strokeWidth={8} /><Line d={`M${x + 78 + c * 106} ${-h + 60 + r * 180} v116`} w={6} color="#d9c493" /><Line d={`M${x + 30 + c * 106} ${-h + 186 + r * 180} h96`} w={9} /></g>
          )))}
        </g>
      );
    })}
  </>
);

// Floors -----------------------------------------------------------------------------------------------------------

export const Planks: React.FC<{color?: string; dark?: string}> = ({color = '#7a4f34', dark = '#4d2f1f'}) => (
  <>
    <rect x={-1500} width={3000} height={1600} fill={color} />
    {Array.from({length: 17}, (_, i) => <Line key={i} d={`M-1500 ${i * 100} H1500`} w={5} color={dark} />)}
    {Array.from({length: 30}, (_, i) => <Line key={i} d={`M${-1450 + ((i * 587) % 2900)} ${(i % 16) * 100} v100`} w={5} color={dark} />)}
  </>
);

export const Tiles: React.FC<{a?: string; b?: string}> = ({a = '#c9b48a', b = '#8f6f54'}) => (
  <>
    <rect x={-1500} width={3000} height={1600} fill={a} />
    {Array.from({length: 120}, (_, i) => ((Math.floor(i / 15) + i) % 2 ? <rect key={i} x={-1500 + (i % 15) * 200} y={Math.floor(i / 15) * 200} width={200} height={200} fill={b} /> : null))}
    {Array.from({length: 16}, (_, i) => <Line key={i} d={`M${-1500 + i * 200} 0 V1600`} w={5} />)}
    {Array.from({length: 9}, (_, i) => <Line key={i} d={`M-1500 ${i * 200} H1500`} w={5} />)}
  </>
);

export const Ground: React.FC<{color?: string; mark?: string}> = ({color = '#b08e5c', mark = '#86683f'}) => (
  <>
    <rect x={-1500} width={3000} height={1600} fill={color} />
    {Array.from({length: 60}, (_, i) => <Line key={i} d={`M${-1460 + ((i * 743) % 2880)} ${30 + ((i * 211) % 1540)} h${40 + (i % 5) * 26}`} w={7} color={mark} />)}
  </>
);
