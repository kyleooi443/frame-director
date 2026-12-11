import React from 'react';
import {AbsoluteFill, Easing, useCurrentFrame} from 'remotion';

// Cinematic transitions between shots. The shot before holds its last frame (frozen) while the next one
// arrives over it, so no shot's own timing moves: narration stays in sync.

export type Kind = 'cut' | 'dissolve' | 'dip' | 'whip' | 'zoom' | 'ink' | 'burn' | 'blur' | 'flash' | 'slide';

/** Length of each transition, in frames. */
export const LEN: Record<Kind, number> = {cut: 0, dissolve: 14, dip: 22, whip: 12, zoom: 16, ink: 22, burn: 24, blur: 16, flash: 12, slide: 16};

/** How each shot arrives. Act cards burn in like film; somber beats dip through black; quick story beats whip. */
export const INTO: Record<string, Kind> = {
  O1: 'burn', O2: 'blur', O3: 'whip', O4: 'dip',
  'A1-0': 'burn', 'A1-1': 'dissolve', 'A1-2': 'zoom', 'A1-3': 'ink', 'A1-4': 'dip', 'A1-5': 'dissolve', 'A1-6': 'zoom', 'A1-7': 'blur',
  'A2-0': 'burn', 'A2-1': 'ink', 'A2-2': 'whip', 'A2-3': 'zoom', 'A2-4': 'blur', 'A2-5': 'flash',
  'A3-0': 'burn', 'A3-1': 'dissolve', 'A3-2': 'dip', 'A3-3': 'blur', 'A3-4': 'whip', 'A3-5': 'zoom', 'A3-6': 'whip', 'A3-7': 'dip',
  'A4-0': 'burn', 'A4-1': 'dissolve', 'A4-2': 'ink', 'A4-3': 'zoom', 'A4-4': 'dissolve', 'A4-5': 'whip', 'A4-6': 'dip', 'A4-7': 'cut', 'A4-8': 'dissolve',
  'A5-0': 'burn', 'A5-1': 'dissolve', 'A5-2': 'blur', 'A5-3': 'zoom', 'A5-4': 'whip', 'A5-5': 'slide', 'A5-6': 'zoom', 'A5-7': 'dip', 'A5-8': 'dissolve',
};

const io = Easing.bezier(0.65, 0, 0.35, 1);
const c01 = (v: number) => Math.min(1, Math.max(0, v));

/** Horizontal-only blur for whip pans (CSS blur is round). */
const HBlur: React.FC<{id: string; px: number}> = ({id, px}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id={id} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${px.toFixed(1)} 0`} /></filter>
  </svg>
);

/** An ink blot that spreads from the centre of the frame, with a ragged, wet edge. */
const inkMask = (p: number) => {
  const r = 20 + 1250 * p * p;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080'><filter id='f' x='-50%' y='-50%' width='200%' height='200%'><feTurbulence type='fractalNoise' baseFrequency='0.009' numOctaves='3' seed='11'/><feDisplacementMap in='SourceGraphic' scale='${(90 + 220 * p).toFixed(0)}' xChannelSelector='R' yChannelSelector='G'/><feGaussianBlur stdDeviation='3'/></filter><circle cx='960' cy='560' r='${r.toFixed(0)}' fill='white' filter='url(#f)'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
};

/** Warm light leak that sweeps across the frame, peaking halfway. */
const Leak: React.FC<{k: number; p: number}> = ({k, p}) => (
  <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: k,
    background: `radial-gradient(ellipse 60% 90% at ${20 + 60 * p}% 45%, rgba(255,246,225,1), rgba(255,170,80,0.85) 30%, rgba(200,70,30,0.5) 55%, rgba(0,0,0,0) 80%)`}} />
);

/** The shot arriving: its first frames reveal it over the held shot before. */
export const Enter: React.FC<{kind: Kind; id: string; children: React.ReactNode}> = ({kind, id, children}) => {
  const f = useCurrentFrame();
  const len = LEN[kind];
  if (!len || f >= len) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = c01(f / len);
  const e = io(p);
  const wrap = (style: React.CSSProperties, extra?: React.ReactNode) => (
    <AbsoluteFill>
      <AbsoluteFill style={style}>{children}</AbsoluteFill>
      {extra}
    </AbsoluteFill>
  );
  switch (kind) {
    case 'dissolve': return wrap({opacity: e});
    case 'dip': return wrap({opacity: io(c01((p - 0.45) / 0.55))});
    case 'whip': {
      const fid = `whip-in-${id}`;
      return wrap({transform: `translateX(${(1 - e) * 1920}px)`, filter: `url(#${fid})`}, <HBlur id={fid} px={70 * Math.sin(Math.PI * Math.min(1, 0.5 + p / 2))} />);
    }
    case 'zoom': return wrap({opacity: e, transform: `scale(${1.28 - 0.28 * e})`, filter: `blur(${(1 - e) * 14}px)`});
    case 'ink': return wrap({maskImage: inkMask(e), WebkitMaskImage: inkMask(e), maskSize: '100% 100%', WebkitMaskSize: '100% 100%'});
    case 'burn': return wrap({opacity: io(c01((p - 0.35) / 0.45))}, <Leak k={Math.sin(Math.PI * p)} p={p} />);
    case 'blur': return wrap({opacity: e, filter: `blur(${(1 - e) * 18}px)`});
    case 'flash': return wrap({opacity: c01((p - 0.35) / 0.25)}, <AbsoluteFill style={{backgroundColor: '#fff6e6', opacity: Math.sin(Math.PI * p) * 0.9, mixBlendMode: 'screen'}} />);
    case 'slide': return wrap({transform: `translateY(${(1 - e) * 1080}px)`, boxShadow: '0 -30px 80px rgba(0,0,0,0.5)'});
    default: return <AbsoluteFill>{children}</AbsoluteFill>;
  }
};

/** The shot leaving: from its own last frame it holds still and leaves the way the next shot arrives. */
export const Exit: React.FC<{kind: Kind; end: number; id: string; children: React.ReactNode}> = ({kind, end, id, children}) => {
  const f = useCurrentFrame();
  const len = LEN[kind];
  if (!len || f < end) return <AbsoluteFill>{children}</AbsoluteFill>;
  const q = c01((f - end) / len);
  const e = io(q);
  const style: React.CSSProperties = (() => {
    switch (kind) {
      case 'dip': return {filter: `brightness(${1 - c01(q / 0.5)})`};
      case 'whip': return {transform: `translateX(${-e * 1920}px)`, filter: `url(#whip-out-${id})`};
      case 'zoom': return {transform: `scale(${1 + 0.4 * e})`, filter: `blur(${e * 10}px)`};
      case 'blur': return {filter: `blur(${e * 18}px)`};
      case 'burn': return {filter: `brightness(${1 + 1.2 * e}) saturate(${1 + 0.5 * e})`};
      case 'flash': return {filter: `brightness(${1 + 1.5 * e})`};
      case 'slide': return {transform: `translateY(${-e * 320}px)`, filter: `brightness(${1 - 0.5 * e})`};
      default: return {};
    }
  })();
  return (
    <AbsoluteFill style={style}>
      {kind === 'whip' && <HBlur id={`whip-out-${id}`} px={70 * Math.sin(Math.PI * Math.min(0.5, q / 2))} />}
      {children}
    </AbsoluteFill>
  );
};

// The grade follows the story: [saturation, contrast, brightness, tint, tint strength]. Warm and gold for hope and
// childhood, vivid for Dapitan, cold and drained for the executions, the arrest and the trial, neutral for today.
type Mood = [number, number, number, string?, number?];
const WARM = '#ffad5c', GOLD = '#ffc46b', COLD = '#3f6a9e';
const NEUTRAL: Mood = [1.06, 1.1, 1];
const MOOD: Record<string, Mood> = {
  O: [1.12, 1.1, 1.02, WARM, 0.14], O4: [0.8, 1.16, 0.95, COLD, 0.22],
  A1: [1.12, 1.1, 1.02, GOLD, 0.16], 'A1-4': [0.78, 1.16, 0.94, COLD, 0.22], 'A1-5': [0.92, 1.12, 0.98, COLD, 0.1], 'A1-6': [1.02, 1.1, 1, WARM, 0.1],
  A2: [1.1, 1.1, 1.02, WARM, 0.12], 'A2-5': [0.9, 1.14, 0.97, COLD, 0.1],
  A3: [0.98, 1.15, 0.98, COLD, 0.08],
  A4: [1.0, 1.12, 1], 'A4-3': [1.12, 1.1, 1.03, GOLD, 0.08], 'A4-4': [1.14, 1.1, 1.03, GOLD, 0.08], 'A4-5': [1.12, 1.1, 1.02, GOLD, 0.06],
  'A4-6': [0.78, 1.18, 0.94, COLD, 0.2], 'A4-8': [0.7, 1.15, 0.95, COLD, 0.15],
  A5: [1.04, 1.1, 1], 'A5-7': [1.06, 1.1, 1.02, WARM, 0.1], 'A5-8': [1.06, 1.1, 1.02, WARM, 0.1],
};
const moodOf = (id: string): Mood => (id === 'O0' || id.endsWith('-0') ? NEUTRAL : MOOD[id] ?? MOOD[id.startsWith('O') ? 'O' : id.split('-')[0]] ?? NEUTRAL);

/** One shot's grade: saturation, contrast and brightness, and a soft-light colour wash for its mood. */
export const Tone: React.FC<{id: string; children: React.ReactNode}> = ({id, children}) => {
  const [sat, con, bri, tint, amt = 0] = moodOf(id);
  return (
    <AbsoluteFill style={{filter: `saturate(${sat}) contrast(${con}) brightness(${bri})`}}>
      {children}
      {tint && <AbsoluteFill style={{backgroundColor: tint, mixBlendMode: 'soft-light', opacity: amt, pointerEvents: 'none'}} />}
    </AbsoluteFill>
  );
};

/** The lens vignette over the whole film; each shot carries its own grade (Tone). */
export const Look: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    <AbsoluteFill>{children}</AbsoluteFill>
    <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 78% 82% at 50% 48%, rgba(0,0,0,0) 52%, rgba(8,5,2,0.28) 78%, rgba(4,2,0,0.62) 100%)'}} />
  </AbsoluteFill>
);

