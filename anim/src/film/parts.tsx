import {useId, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {IdPrefix, INK, InkDefs, Line, Part} from '../characters/ink';

// Building blocks for the archival and graphic shots. Everything is laid out at 1920x1080.

export const PAPER = '#dcc9a1';
export const SHEET = '#efe3c4';
export const RED = '#a12a22';
export const BLUE = '#23689b';
export const TITLE = 'Baskerville, Georgia, serif';
export const TYPED = '"American Typewriter", Courier, monospace';
export const HAND = '"Snell Roundhand", cursive';

/** Seconds since the shot began, and its length in seconds. */
export const useShot = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  return {t: frame / fps, dur: durationInFrames / fps};
};

/** Goes smoothly from 0 to 1 between two times. */
export const ramp = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});

/** Fixed pseudo-random number from 0 to 1. The same `n` always gives the same number. */
export const pick = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

const SURFACE = {
  paper: `radial-gradient(ellipse at 22% 18%, rgba(120,80,30,0.22), transparent 42%), radial-gradient(ellipse at 84% 78%, rgba(120,70,20,0.26), transparent 46%), ${PAPER}`,
  desk: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0 3px, transparent 3px 216px), linear-gradient(160deg, #7a4f34, #4a2c1c)',
  dark: 'radial-gradient(ellipse at 50% 45%, #33221a, #120b09 75%)',
};

/** A picture file from media/props/ inside a drawing. The render waits until it is loaded. `aged` lays it on like old print. */
export const Pic: React.FC<{file: string; x: number; y: number; w: number; h: number; aged?: boolean; opacity?: number; blend?: 'multiply' | 'normal'}> = ({file, x, y, w, h, aged = true, opacity = 1, blend = 'normal'}) => {
  const [handle] = useState(() => delayRender(`Loading ${file}`));
  return (
    <image
      href={staticFile(`props/${file}`)} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" opacity={opacity}
      style={{filter: aged ? 'sepia(0.45) saturate(0.8) brightness(0.97)' : undefined, mixBlendMode: blend}}
      onLoad={() => continueRender(handle)} onError={() => cancelRender(new Error(`Missing media/props/${file}. Run scripts/textures.sh for wood.jpg and paper.jpg.`))}
    />
  );
};

/**
 * A desk top seen by a moving camera: it starts low and turned, then rises over the papers while it pushes toward `focus`.
 * `tilt` is how far the desk is turned at the start and at the end, from -1 to 1.
 */
export const Stage: React.FC<{on?: keyof typeof SURFACE; zoom?: [number, number]; focus?: [number, number]; tilt?: [number, number]; children: React.ReactNode}> = ({
  on = 'paper', zoom = [1, 1.05], focus = [960, 540], tilt = [-0.8, 0.5], children,
}) => {
  const {t, dur} = useShot();
  const go = (from: number, to: number) => interpolate(t, [0, dur], [from, to], {easing: Easing.inOut(Easing.sin), extrapolateRight: 'clamp'});
  const turn = go(...tilt);
  return (
    <AbsoluteFill style={{background: SURFACE[on], perspective: 1700, perspectiveOrigin: '50% 42%', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: '-25%', top: '-25%', width: '150%', height: '150%', transformOrigin: `${((focus[0] + 480) / 2880) * 100}% ${((focus[1] + 270) / 1620) * 100}%`, transform: `scale(${go(...zoom)}) rotateX(${go(19, 9)}deg) rotateY(${3.5 * turn}deg) rotateZ(${2.2 * turn}deg)`}}>
        <svg viewBox="-480 -270 2880 1620" width="100%" height="100%">
          <InkDefs />
          <IdPrefix.Provider value={useId()}>
            <Pic file={on === 'paper' ? 'paper.jpg' : 'wood.jpg'} x={-480} y={-270} w={2880} h={1620} aged={false} blend={on === 'paper' ? 'multiply' : 'normal'} opacity={on === 'dark' ? 0.26 : 1} />
            {on === 'desk' ? <><radialGradient id="lamplight" cx="0.42" cy="0.36" r="0.75"><stop offset="0" stopColor="#ffce86" stopOpacity="0.42" /><stop offset="0.5" stopColor="#3a1c10" stopOpacity="0.08" /><stop offset="1" stopColor="#12060a" stopOpacity="0.7" /></radialGradient><rect x={-480} y={-270} width={2880} height={1620} fill="url(#lamplight)" /></> : null}
            {children}
          </IdPrefix.Provider>
        </svg>
      </div>
      {/* The far edge of the desk is out of focus. */}
      <AbsoluteFill style={{backdropFilter: `blur(${go(5, 2.5)}px)`, maskImage: 'linear-gradient(#000, transparent 20%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 48%, rgba(20,8,4,0.62) 100%)'}} />
    </AbsoluteFill>
  );
};

/** A sheet of old paper centered on (x, y), with an inked edge and a soft shadow. Children use the sheet's own center as (0, 0). */
export const Doc: React.FC<{id: string; x: number; y: number; w: number; h: number; turn?: number; fill?: string; children?: React.ReactNode}> = ({
  id, x, y, w, h, turn = 0, fill = SHEET, children,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    {[[26, 34, 0.14], [18, 24, 0.16], [10, 13, 0.22]].map(([dx, dy, o]) => <rect key={dx} x={-w / 2 + dx} y={-h / 2 + dy} width={w} height={h} rx={dx / 2} fill="#12060a" opacity={o} />)}
    <Part id={id} d={`M${-w / 2} ${-h / 2} H${w / 2} V${h / 2} H${-w / 2} Z`} fill={fill} ink={6} shade={0.14}><Pic file="paper.jpg" x={-w / 2} y={-h / 2} w={w} h={h} aged={false} opacity={0.8} blend="multiply" /></Part>
    {children}
  </g>
);

export const Text: React.FC<{x?: number; y: number; size: number; font?: string; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; spacing?: number; opacity?: number; children: React.ReactNode}> = ({
  x = 0, y, size, font = TITLE, color = INK, anchor = 'middle', weight = 400, spacing, opacity, children,
}) => (
  <text x={x} y={y} fontSize={size} fontFamily={font} fill={color} textAnchor={anchor} fontWeight={weight} letterSpacing={spacing} opacity={opacity}>{children}</text>
);

/** Handwriting that appears from left to right. `show` goes from 0 to 1. */
export const Written: React.FC<{id: string; x: number; y: number; size: number; show: number; width: number; children: string}> = ({id, x, y, size, show, width, children}) => {
  const clip = `${useId()}-${id}`;
  return (
    <>
      <clipPath id={clip}><rect x={x - 20} y={y - size * 1.2} width={(width + 40) * show} height={size * 1.8} /></clipPath>
      <g clipPath={`url(#${clip})`}><Text x={x} y={y} size={size} font={HAND} color="#2a1c3a" anchor="start" weight={700}>{children}</Text></g>
    </>
  );
};

/** Ink stamp that lands at time `at`. */
export const Stamp: React.FC<{at: number; x: number; y: number; turn?: number; lines: string[]; size?: number}> = ({at, x, y, turn = -12, lines, size = 1}) => {
  const {t} = useShot();
  if (t < at) return null;
  const drop = interpolate(t, [at, at + 0.12], [1.9, 1], {extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${drop * size})`} opacity={0.82}>
      <rect x={-210} y={-88} width={420} height={176} rx={20} fill="none" stroke={RED} strokeWidth={13} />
      <rect x={-190} y={-68} width={380} height={136} rx={10} fill="none" stroke={RED} strokeWidth={4} />
      {lines.map((l, i) => <Text key={l} y={(i - (lines.length - 1) / 2) * 56 + 16} size={i ? 34 : 52} font={TYPED} color={RED} weight={700} spacing={3}>{l}</Text>)}
    </g>
  );
};

/** Marks a drawn document, so nobody takes it for a real one. */
export const Illustration: React.FC = () => (
  <div style={{position: 'absolute', top: 44, right: 52, padding: '8px 20px', borderRadius: 6, background: 'rgba(23,16,14,0.78)', color: '#f5ead2', font: `26px ${TITLE}`}}>Illustration</div>
);

/** Lines of writing too small to read. */
export const Scribble: React.FC<{x: number; y: number; w: number; rows: number; gap?: number; seed?: number}> = ({x, y, w, rows, gap = 34, seed = 0}) => (
  <>
    {Array.from({length: rows}, (_, i) => (
      <Line key={i} d={`M${x} ${y + i * gap} H${x + w * (i === rows - 1 ? 0.55 : 0.86 + 0.14 * pick(seed + i))}`} w={4} color="rgba(50,32,24,0.55)" />
    ))}
  </>
);
