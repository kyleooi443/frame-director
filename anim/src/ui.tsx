import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './style';

export const ease = Easing.bezier(0.45, 0, 0.25, 1);

/** 0..1 progress over the current sequence, eased. */
export const useProgress = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return ease(Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1))));
};

/** Fade in at the start and out at the end of a span, in frames. */
export const useFade = (inF = 10, outF = 0, delay = 0) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const a = interpolate(frame, [delay, delay + inF], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const b = outF ? interpolate(frame, [durationInFrames - outF, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return a * b;
};

/** Parchment background: flat colour, fibre texture from a fixed-seed SVG noise, dark edges. */
export const Paper: React.FC<{color?: string; children?: React.ReactNode}> = ({color = C.paper, children}) => (
  <AbsoluteFill style={{backgroundColor: color}}>
    <svg width="1920" height="1080" style={{position: 'absolute', opacity: 0.35, mixBlendMode: 'multiply'}}>
      <filter id="fibre">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves="4" seed="7" />
        <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.6 0" />
      </filter>
      <rect width="1920" height="1080" filter="url(#fibre)" />
    </svg>
    {children}
    <Vignette />
  </AbsoluteFill>
);

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.45}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(30,18,8,${strength}) 100%)`, pointerEvents: 'none'}} />
);

type View = {x: number; y: number; w: number}; // centre and width of the visible part, in image pixels

/** Slow camera move over a large image: interpolates the visible window from `from` to `to`. */
export const Pan: React.FC<{src: string; iw: number; ih: number; from: View; to: View; filter?: string}> = ({src, iw, ih, from, to, filter}) => {
  const p = useProgress();
  const cx = from.x + (to.x - from.x) * p;
  const cy = from.y + (to.y - from.y) * p;
  const w = from.w * Math.pow(to.w / from.w, p);
  const s = 1920 / w;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: C.night}}>
      <Img
        src={staticFile(src)}
        style={{position: 'absolute', width: iw * s, height: ih * s, left: 960 - cx * s, top: 540 - cy * s, filter}}
      />
    </AbsoluteFill>
  );
};

/** A photo print lying on the paper, drifting and growing slowly. */
export const Print: React.FC<{
  src: string; w: number; h: number; x?: number; y?: number; rot?: number; zoom?: [number, number];
  drift?: [number, number]; border?: number; delay?: number; filter?: string;
}> = ({src, w, h, x = 960, y = 520, rot = -1.5, zoom = [1, 1.08], drift = [0, 0], border = 18, delay = 0, filter = 'sepia(0.25) contrast(1.05)'}) => {
  const p = useProgress();
  const a = useFade(12, 0, delay);
  const s = zoom[0] + (zoom[1] - zoom[0]) * p;
  return (
    <div
      style={{
        position: 'absolute', left: x - w / 2 + drift[0] * p, top: y - h / 2 + drift[1] * p, width: w, height: h,
        transform: `rotate(${rot}deg) scale(${s}) translateY(${(1 - a) * 30}px)`, opacity: a,
        backgroundColor: '#f4ecd8', padding: border, boxSizing: 'border-box',
        boxShadow: '0 18px 40px rgba(40,25,10,0.45), 0 2px 6px rgba(40,25,10,0.35)',
      }}
    >
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter}} />
    </div>
  );
};

/** Yellow year tag, top right, like the reference's date badges. */
export const YearTag: React.FC<{text: string; delay?: number}> = ({text, delay = 6}) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [delay, delay + 12], [260, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <div style={{position: 'absolute', right: 70 - x, top: 60, transform: 'skewX(-12deg)', backgroundColor: C.yellow,
      border: `5px solid ${C.ink}`, padding: '4px 30px', boxShadow: `6px 6px 0 ${C.ink}`, opacity: x > 250 ? 0 : 1}}>
      <div style={{transform: 'skewX(12deg)', fontFamily: F.label, fontWeight: 900, fontSize: 58, color: C.ink, letterSpacing: 2}}>{text}</div>
    </div>
  );
};

/** Bold map / scene label with an ink outline. */
export const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; delay?: number; align?: 'left' | 'center' | 'right'}> = ({x, y, text, size = 44, color = C.ink, delay = 0, align = 'center'}) => {
  const a = useFade(10, 0, delay);
  const shift = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${shift}, -50%) scale(${0.9 + 0.1 * a})`, opacity: a,
      fontFamily: F.label, fontWeight: 900, fontSize: size, color, textTransform: 'uppercase', letterSpacing: 1.5, whiteSpace: 'nowrap',
      textShadow: '0 0 6px rgba(240,228,200,0.9), 0 0 2px rgba(240,228,200,1)'}}>
      {text}
    </div>
  );
};

/** Small source line for archival images, bottom left above the captions. */
export const Credit: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 40, top: 34, fontFamily: F.body, fontWeight: 600, fontSize: 20, color: 'rgba(43,34,28,0.75)',
    backgroundColor: 'rgba(240,230,205,0.7)', padding: '3px 10px', borderRadius: 3}}>
    {text}
  </div>
);

/** Marks a graphic we made, so nobody mistakes it for an original document. */
export const Recreation: React.FC<{text?: string}> = ({text = 'Recreation — not an original document'}) => (
  <div style={{position: 'absolute', right: 40, top: 34, fontFamily: F.body, fontWeight: 700, fontSize: 20, color: '#fff',
    backgroundColor: 'rgba(179,53,43,0.85)', padding: '4px 12px', borderRadius: 3, letterSpacing: 0.5}}>
    {text}
  </div>
);

export const ActCard: React.FC<{num: string; title: string}> = ({num, title}) => {
  const frame = useCurrentFrame();
  const a = useFade(12, 10);
  const line = interpolate(frame, [4, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <Paper>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: a}}>
        <div style={{fontFamily: F.label, fontWeight: 900, fontSize: 54, color: C.red, letterSpacing: 14}}>{num}</div>
        <div style={{width: 620 * line, height: 6, backgroundColor: C.ink, margin: '18px 0 26px'}} />
        <div style={{fontFamily: F.title, fontWeight: 900, fontSize: 104, color: C.ink, textAlign: 'center', lineHeight: 1.05}}>{title}</div>
      </AbsoluteFill>
    </Paper>
  );
};

export const TitleCard: React.FC = () => {
  const a = useFade(18, 14);
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, 120], [1.04, 1], {extrapolateRight: 'clamp'});
  return (
    <Paper color="#e4d3ad">
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: a, transform: `scale(${s})`}}>
        <div style={{fontFamily: F.title, fontStyle: 'italic', fontSize: 132, color: C.ink, lineHeight: 1}}>The Accidental Radical</div>
        <div style={{width: 520, height: 5, backgroundColor: C.red, margin: '34px 0 28px'}} />
        <div style={{fontFamily: F.label, fontWeight: 900, fontSize: 40, color: C.ink, letterSpacing: 6}}>GED 103 / BSCS [YOUR SECTION]</div>
        <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 32, color: C.ink, marginTop: 14, letterSpacing: 3}}>AY 2026–2027</div>
      </AbsoluteFill>
    </Paper>
  );
};

/** Burned-in narration captions, one segment at a time. */
export const Captions: React.FC<{segs: {text: string; from: number; to: number}[]}> = ({segs}) => {
  const frame = useCurrentFrame();
  const seg = segs.find((s, i) => frame >= s.from && frame < (segs[i + 1]?.from ?? s.to + 12));
  if (!seg) return null;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 54, pointerEvents: 'none'}}>
      <div style={{maxWidth: 1500, textAlign: 'center', fontFamily: F.body, fontWeight: 600, fontSize: 40, lineHeight: 1.32,
        color: '#fffaf0', backgroundColor: 'rgba(20,16,12,0.72)', padding: '10px 26px', borderRadius: 6}}>
        {seg.text}
      </div>
    </AbsoluteFill>
  );
};
