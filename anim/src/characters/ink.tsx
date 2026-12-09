import {createContext, useContext} from 'react';

// Shared ink-and-airbrush drawing parts for the 2D characters (docs/characters/prompts.md).

export const INK = '#17100e';
export const SKIN = '#fbf9f6';
const LAVENDER = '#a9a3b4';

/** Clip paths need ids that are unique on the page. Each figure puts its own prefix here. */
export const IdPrefix = createContext('');

/** One inked part: flat color, light sliver on the upper-right edge, soft shade at the lower left, uneven outline. */
export const Part: React.FC<{id: string; d: string; fill: string; light?: string; ink?: number; shade?: number; children?: React.ReactNode}> = ({
  id, d, fill, light, ink = 10, shade = 0.5, children,
}) => {
  const clip = `${useContext(IdPrefix)}-${id}`;
  return (
    <g data-part={id}>
      <clipPath id={clip}><path d={d} /></clipPath>
      {/* The ink sits a little low and left, so the line is heavier on the shadow side and bottom edges. */}
      <path d={d} fill={INK} stroke={INK} strokeWidth={ink} strokeLinejoin="round" transform={`translate(${-ink * 0.25} ${ink * 0.35})`} />
      <g clipPath={`url(#${clip})`}>
        <path d={d} fill={light ?? fill} />
        <path d={d} fill={fill} transform={light ? `translate(${-ink * 0.85} ${ink * 0.85})` : undefined} />
        <path d={d} fill="url(#shade)" opacity={shade} />
        {children}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={ink} strokeLinejoin="round" />
    </g>
  );
};

/** Thin interior ink line: folds, seams, strands. */
export const Line: React.FC<{d: string; w?: number; color?: string}> = ({d, w = 4, color = INK}) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);

export const Mirror: React.FC<{children: React.ReactNode; on?: boolean}> = ({children, on = true}) => (
  <g transform={on ? 'scale(-1 1)' : undefined}>{children}</g>
);

const SKULL = {
  front: 'M0 40 C-92 40 -150 108 -151 212 C-156 306 -92 366 0 366 C92 366 156 306 151 212 C150 108 92 40 0 40 Z',
  side: 'M-20 40 C-112 44 -158 120 -166 216 C-170 306 -108 366 -20 366 C40 366 84 346 112 306 C150 250 166 190 150 120 C130 60 60 38 -20 40 Z',
};
const EAR = 'M-140 190 C-168 176 -186 200 -180 230 C-176 254 -160 264 -140 254 Z';

/** Plain white head with lavender-grey airbrushing over the lower half. The side view faces the viewer's left. */
export const Skull: React.FC<{view: View}> = ({view}) => {
  const d = view === 'side' ? SKULL.side : SKULL.front;
  return (
    <>
      {view === 'side' ? null : (
        <>
          <Part id="ear_1" d={EAR} fill={SKIN} shade={0.25} ink={9}><Line d="M-156 206 C-168 208 -168 230 -158 238" w={3} /></Part>
          <Mirror><Part id="ear_2" d={EAR} fill={SKIN} shade={0.25} ink={9}><Line d="M-156 206 C-168 208 -168 230 -158 238" w={3} /></Part></Mirror>
        </>
      )}
      <Part id="skull" d={d} fill={SKIN} shade={0} ink={11}>
        <path d={d} fill={LAVENDER} />
        {view === 'back' ? null : <ellipse cx={view === 'side' ? -40 : 16} cy={196} rx={148} ry={128} fill={SKIN} filter="url(#airbrush)" />}
      </Part>
    </>
  );
};

/** Ear of the side view. Draw it after the hair. */
export const SideEar: React.FC = () => (
  <Part id="ear_side" d="M14 212 C14 188 58 186 60 218 C62 242 44 262 28 260 C16 258 14 236 14 212 Z" fill={SKIN} shade={0.3} ink={8}>
    <Line d="M26 218 C30 204 48 206 48 222 C48 232 42 240 36 242" w={3} />
  </Part>
);

/** Small dark oval under a heavy upper lid. A child's `round` eye has no lid. */
const Eye: React.FC<{x: number; w?: number; h?: number; closed?: boolean; round?: boolean}> = ({x, w = 1, h = 1, closed, round}) => (
  <g transform={`translate(${x} 226) scale(${w} ${h})`}>
    {closed ? null : round ? <ellipse rx={12} ry={17} fill={INK} /> : <path d="M-15 -3 C-15 17 15 17 15 -3 Z" fill={INK} />}
    {round && !closed ? null : <Line d={closed ? 'M-21 4 C-10 10 10 10 21 4' : 'M-22 0 C-11 -8 11 -8 22 0'} w={closed ? 6 : 7} />}
  </g>
);

/** Both eyes and brows, placed for the view. Nothing from behind. */
export const Eyes: React.FC<{view: View; closed?: boolean; brow?: number; size?: number; round?: boolean}> = ({view, closed, brow = 8, size = 1, round}) => {
  if (view === 'back') return null;
  const browD = 'M-27 0 C-12 -7 10 -7 28 3';
  return view === 'side' ? (
    <>
      <Eye x={-110} w={0.8 * size} h={size} closed={closed} round={round} />
      <g transform="translate(-108 192) scale(-0.85 1)"><Line d={browD} w={brow} /></g>
    </>
  ) : (
    <>
      <Eye x={-48} w={size} h={size} closed={closed} round={round} />
      <Eye x={52} w={size} h={size} closed={closed} round={round} />
      <g transform="translate(-50 192) scale(-1 1)"><Line d={browD} w={brow} /></g>
      <g transform="translate(54 192)"><Line d={browD} w={brow} /></g>
    </>
  );
};

/**
 * Outline of a limb that hangs from (0, 0) and bends by `bend` degrees at its elbow or knee.
 * `w` is the width at the top, the joint and the end. Also returns where the hand or foot goes.
 */
export const limb = (upper: number, lower: number, bend: number, w: [number, number, number]) => {
  const a = (bend * Math.PI) / 180;
  const dir = [-Math.sin(a), Math.cos(a)];
  const end: [number, number] = [dir[0] * lower, upper + dir[1] * lower];
  const soft = 0.45 * Math.min(upper, lower); // length of the rounded part on each side of the joint
  const center: [number, number][] = [[0, 0]];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const k = [(1 - t) ** 2 * -soft, t ** 2 * soft];
    center.push([k[1] * dir[0], upper + k[0] + k[1] * dir[1]]);
  }
  center.push(end);
  const n = center.length - 1;
  const sides = center.map(([x, y], i) => {
    const [x0, y0] = center[Math.max(0, i - 1)];
    const [x1, y1] = center[Math.min(n, i + 1)];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const t = i === 0 ? 0 : i === n ? 1 : 0.5 + (0.2 * (i - 7)) / 6;
    const half = (t < 0.5 ? w[0] + (w[1] - w[0]) * t * 2 : w[1] + (w[2] - w[1]) * (t * 2 - 1)) / 2;
    const nx = (-(y1 - y0) / len) * half;
    const ny = ((x1 - x0) / len) * half;
    return [[x + nx, y + ny], [x - nx, y - ny]];
  });
  const p = (q: number[]) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  const down = sides.map((s) => p(s[0])).join(' L');
  const up = sides.map((s) => p(s[1])).reverse().join(' L');
  return {d: `M${down} L${up} A${w[0] / 2} ${w[0] / 2} 0 0 0 ${p(sides[0][0])} Z`, end};
};

export type View = 'front' | 'side' | 'back';

/** Gradients and filters. Put one in every <svg> that holds figures. */
export const InkDefs: React.FC = () => (
  <defs>
    <linearGradient id="shade" x1="0" y1="1" x2="0.6" y2="0.35">
      <stop offset="0" stopColor="#0d0712" stopOpacity="0.9" />
      <stop offset="1" stopColor="#0d0712" stopOpacity="0" />
    </linearGradient>
    <filter id="airbrush" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16" /></filter>
    {/* Bends every edge by a few pixels, like hand inking. The seed is fixed, so every render is identical. */}
    <filter id="hand" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={3} />
      <feDisplacementMap in="SourceGraphic" scale={7} xChannelSelector="R" yChannelSelector="G" />
      {/* Displacement leaves stair-stepped edges; this small blur smooths them. */}
      <feGaussianBlur stdDeviation="0.7" />
    </filter>
  </defs>
);
