import {useId} from 'react';
import {AbsoluteFill, Easing, getStaticFiles, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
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

/** Full-frame drawing surface with a slow push toward `focus`. */
export const Stage: React.FC<{on?: keyof typeof SURFACE; zoom?: [number, number]; focus?: [number, number]; children: React.ReactNode}> = ({
  on = 'paper', zoom = [1, 1.05], focus = [960, 540], children,
}) => {
  const {t, dur} = useShot();
  const s = interpolate(t, [0, dur], zoom, {easing: Easing.inOut(Easing.sin)});
  return (
    <AbsoluteFill style={{background: SURFACE[on]}}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <InkDefs />
        <IdPrefix.Provider value={useId()}>
          <g transform={`translate(${focus[0]} ${focus[1]}) scale(${s}) translate(${-focus[0]} ${-focus[1]})`}>{children}</g>
        </IdPrefix.Provider>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, transparent 52%, rgba(25,10,4,0.5) 100%)'}} />
    </AbsoluteFill>
  );
};

/** A sheet of old paper centered on (x, y), with an inked edge and a soft shadow. Children use the sheet's own center as (0, 0). */
export const Doc: React.FC<{id: string; x: number; y: number; w: number; h: number; turn?: number; fill?: string; children?: React.ReactNode}> = ({
  id, x, y, w, h, turn = 0, fill = SHEET, children,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <rect x={-w / 2 + 14} y={-h / 2 + 20} width={w} height={h} fill="#1a0c06" opacity={0.35} />
    <Part id={id} d={`M${-w / 2} ${-h / 2} H${w / 2} V${h / 2} H${-w / 2} Z`} fill={fill} ink={6} shade={0.14} />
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

/** A full-frame picture with a slow zoom or pan, or a note when the file is not in media/images/ yet. */
export const Archival: React.FC<{file: string; from?: [number, number, number]; to?: [number, number, number]; label?: string; fit?: 'cover' | 'frame'}> = ({
  file, from = [50, 50, 1], to = [50, 45, 1.12], label, fit = 'cover',
}) => {
  const {t, dur} = useShot();
  const at = (i: number) => interpolate(t, [0, dur], [from[i], to[i]], {easing: Easing.inOut(Easing.sin)});
  const found = getStaticFiles().some((f) => f.name === `images/${file}`);
  return (
    <AbsoluteFill style={{background: SURFACE.paper}}>
      {found ? (
        <AbsoluteFill style={fit === 'frame' ? {inset: 'auto', left: 560, top: 60, width: 800, height: 860, background: '#f4ead0', padding: 26, boxShadow: '0 0 0 6px #17100e, 18px 26px 40px rgba(20,8,2,0.5)', transform: 'rotate(-1.2deg)', overflow: 'hidden'} : {overflow: 'hidden'}}>
          <div style={{width: '100%', height: '100%', overflow: 'hidden'}}>
            <Img src={staticFile(`images/${file}`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${at(0)}% ${at(1)}%`, transform: `scale(${at(2)})`, transformOrigin: `${at(0)}% ${at(1)}%`, filter: 'sepia(0.35) contrast(1.04)'}} />
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', border: `10px dashed ${RED}`, color: INK, font: `44px ${TYPED}`, textAlign: 'center', padding: 120}}>
          <div>IMAGE NEEDED<br /><span style={{fontSize: 34}}>{file}</span></div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, transparent 55%, rgba(25,10,4,0.55) 100%)'}} />
      {label ? <div style={{position: 'absolute', left: 70, top: 56, padding: '12px 26px', background: SHEET, color: INK, boxShadow: `0 0 0 5px ${INK}`, font: `40px ${TITLE}`, opacity: ramp(t, 0.3, 0.8)}}>{label}</div> : null}
    </AbsoluteFill>
  );
};

/** Lines of writing too small to read. */
export const Scribble: React.FC<{x: number; y: number; w: number; rows: number; gap?: number; seed?: number}> = ({x, y, w, rows, gap = 34, seed = 0}) => (
  <>
    {Array.from({length: rows}, (_, i) => (
      <Line key={i} d={`M${x} ${y + i * gap} H${x + w * (i === rows - 1 ? 0.55 : 0.86 + 0.14 * pick(seed + i))}`} w={4} color="rgba(50,32,24,0.55)" />
    ))}
  </>
);
