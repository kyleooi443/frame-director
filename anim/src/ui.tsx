import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './style';

// Motion vocabulary (docs/pilot/motion.md). Measured from the reference video and the team's own sites:
/** Camera moves and wipes: slow in, slow out. */
export const ease = Easing.bezier(0.65, 0, 0.35, 1);
/** Arrivals (text, prints, panels): expo out, the team's sites' cubic-bezier(0.16, 1, 0.3, 1). */
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
/** Unmasks: expo in-out. */
export const easeMask = Easing.bezier(0.87, 0, 0.13, 1);
/** Small things that pop in with one overshoot, like the reference's props and badges. */
export const pop = Easing.out(Easing.back(1.7));

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** from -> to between frames a and b. */
export const tween = (frame: number, a: number, b: number, from: number, to: number, easing = easeOut) =>
  interpolate(frame, [a, b], [from, to], {...clamp, easing});

/** 0..1 progress over the current sequence, eased. */
export const useProgress = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return ease(Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1))));
};

/** 0..1 progress over the current sequence at constant speed: the reference's slow drifts are linear. */
export const useLinear = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
};

/** Fade in at the start and out at the end of a span, in frames. */
export const useFade = (inF = 10, outF = 0, delay = 0) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const a = interpolate(frame, [delay, delay + inF], [0, 1], clamp);
  const b = outF ? interpolate(frame, [durationInFrames - outF, durationInFrames], [1, 0], clamp) : 1;
  return a * b;
};

/** Parchment: flat colour, fixed-seed fibre texture, a warm key light from the top left, dark edges. */
export const Paper: React.FC<{color?: string; children?: React.ReactNode}> = ({color = C.paper, children}) => (
  <AbsoluteFill style={{backgroundColor: color}}>
    <svg width="1920" height="1080" style={{position: 'absolute', opacity: 0.35, mixBlendMode: 'multiply'}}>
      <filter id="fibre">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves="4" seed="7" />
        <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.6 0" />
      </filter>
      <rect width="1920" height="1080" filter="url(#fibre)" />
    </svg>
    <KeyLight />
    {children}
    <Vignette />
  </AbsoluteFill>
);

/** Soft warm window light from the top left, falling off to a cool shadow at the bottom right. */
export const KeyLight: React.FC<{strength?: number}> = ({strength = 1}) => (
  <AbsoluteFill style={{pointerEvents: 'none', opacity: strength, mixBlendMode: 'soft-light',
    background: 'radial-gradient(ellipse 70% 80% at 18% 12%, rgba(255,238,200,0.9), rgba(255,238,200,0) 60%), linear-gradient(135deg, rgba(0,0,0,0) 45%, rgba(20,30,50,0.55) 100%)'}} />
);

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.45}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(30,18,8,${strength}) 100%)`, pointerEvents: 'none'}} />
);

/** Lens blur at the frame edges: whatever is underneath goes soft outside the centre ellipse. */
export const LensBlur: React.FC<{px?: number; clear?: number}> = ({px = 7, clear = 52}) => {
  const mask = `radial-gradient(ellipse 62% 66% at 50% 48%, transparent ${clear}%, black 100%)`;
  return <AbsoluteFill style={{pointerEvents: 'none', backdropFilter: `blur(${px}px)`, WebkitBackdropFilter: `blur(${px}px)`, maskImage: mask, WebkitMaskImage: mask}} />;
};

type View = {x: number; y: number; w: number}; // centre and width of the visible part, in image pixels

/** Slow camera move over a large image, at constant speed, opening on a short focus pull. */
export const Pan: React.FC<{src: string; iw: number; ih: number; from: View; to: View; filter?: string}> = ({src, iw, ih, from, to, filter = ''}) => {
  const p = useLinear();
  const frame = useCurrentFrame();
  const focus = tween(frame, 0, 20, 8, 0);
  const cx = from.x + (to.x - from.x) * p;
  const cy = from.y + (to.y - from.y) * p;
  const w = from.w * Math.pow(to.w / from.w, p);
  const s = 1920 / w;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: C.night}}>
      <Img src={staticFile(src)}
        style={{position: 'absolute', width: iw * s, height: ih * s, left: 960 - cx * s, top: 540 - cy * s, filter: `${filter} blur(${focus}px)`}} />
      <LensBlur />
    </AbsoluteFill>
  );
};

/**
 * A photo print lying on the paper. It unmasks upward while the photo settles from 1.12x
 * (the team's sites' hero plate), with a focus pull, then drifts at constant speed.
 */
export const Print: React.FC<{
  src: string; w: number; h: number; x?: number; y?: number; rot?: number; zoom?: [number, number];
  drift?: [number, number]; border?: number; delay?: number; filter?: string;
}> = ({src, w, h, x = 960, y = 520, rot = -1.5, zoom = [1, 1.06], drift = [0, 0], border = 18, delay = 0, filter = 'sepia(0.25) contrast(1.05)'}) => {
  const frame = useCurrentFrame() - delay;
  const p = useLinear();
  const u = tween(frame, 0, 26, 0, 1, easeMask);
  const settle = tween(frame, 0, 50, 1.12, 1);
  const focus = tween(frame, 4, 30, 9, 0);
  const s = zoom[0] + (zoom[1] - zoom[0]) * p;
  if (frame < 0) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2 + drift[0] * p, top: y - h / 2 + drift[1] * p, width: w, height: h,
      transform: `rotate(${rot}deg) scale(${s})`}}>
      {/* shadow cast by the key light (top left), so it falls to the bottom right */}
      <div style={{position: 'absolute', inset: 0, opacity: u,
        boxShadow: '2px 3px 4px rgba(30,18,8,0.35), 14px 22px 34px rgba(30,18,8,0.38), 34px 56px 90px rgba(30,18,8,0.28)'}} />
      <div style={{position: 'absolute', inset: 0, backgroundColor: '#f4ecd8', padding: border, boxSizing: 'border-box',
        clipPath: `inset(${(1 - u) * 100}% 0 0 0)`}}>
        <div style={{width: '100%', height: '100%', overflow: 'hidden'}}>
          <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `${filter} blur(${focus}px)`, transform: `scale(${settle})`}} />
        </div>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(255,248,230,0.22), rgba(255,248,230,0) 42%, rgba(0,0,0,0) 70%, rgba(20,12,4,0.14))'}} />
      </div>
    </div>
  );
};

/** Yellow year tag, top right, like the reference's date badges: slides in, then settles with one overshoot. */
export const YearTag: React.FC<{text: string; delay?: number}> = ({text, delay = 6}) => {
  const frame = useCurrentFrame() - delay;
  const x = tween(frame, 0, 16, 300, 0);
  const s = tween(frame, 4, 18, 0.85, 1, pop);
  if (frame < 0) return null;
  return (
    <div style={{position: 'absolute', right: 70 - x, top: 60, transform: `skewX(-12deg) scale(${s})`, transformOrigin: 'right center', backgroundColor: C.yellow,
      border: `5px solid ${C.ink}`, padding: '4px 30px', boxShadow: `6px 6px 0 ${C.ink}, 14px 18px 30px rgba(20,12,4,0.35)`}}>
      <div style={{transform: 'skewX(12deg)', fontFamily: F.label, fontWeight: 900, fontSize: 58, color: C.ink, letterSpacing: 2}}>{text}</div>
    </div>
  );
};

/** Words rise one by one out of a mask (the reference's word-by-word reveal, the team's sites' masked lines). */
export const Rise: React.FC<{text: string; delay?: number; stagger?: number; dur?: number}> = ({text, delay = 0, stagger = 2, dur = 20}) => {
  const frame = useCurrentFrame() - delay;
  return (
    <>
      {text.split(' ').map((w, i) => {
        const k = tween(frame, i * stagger, i * stagger + dur, 0, 1);
        return (
          <React.Fragment key={i}>
            {i > 0 && ' '}
            <span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: '0.06em 0.08em 0.1em', margin: '-0.06em -0.08em -0.1em'}}>
              <span style={{display: 'inline-block', transform: `translateY(${(1 - k) * 115}%)`}}>{w}</span>
            </span>
          </React.Fragment>
        );
      })}
    </>
  );
};

/** Bold map / scene label with a soft paper glow; words rise in. */
export const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; delay?: number; align?: 'left' | 'center' | 'right'; opacity?: number}> = ({x, y, text, size = 44, color = C.ink, delay = 0, align = 'center', opacity = 1}) => {
  const frame = useCurrentFrame();
  const shift = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  if (frame < delay || opacity <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${shift}, -50%)`, opacity,
      fontFamily: F.label, fontWeight: 900, fontSize: size, color, textTransform: 'uppercase', letterSpacing: 1.5, whiteSpace: 'nowrap',
      textShadow: '0 0 6px rgba(240,228,200,0.9), 0 0 2px rgba(240,228,200,1)'}}>
      <Rise text={text} delay={delay} />
    </div>
  );
};

/** Small source line for archival images, top left. */
export const Credit: React.FC<{text: string}> = ({text}) => {
  const a = useFade(14, 0, 8);
  return (
    <div style={{position: 'absolute', left: 40, top: 34, opacity: a, fontFamily: F.body, fontWeight: 600, fontSize: 20, color: 'rgba(43,34,28,0.75)',
      backgroundColor: 'rgba(240,230,205,0.7)', padding: '3px 10px', borderRadius: 3}}>
      {text}
    </div>
  );
};

/** Marks a graphic we made, so nobody mistakes it for an original document. */
export const Recreation: React.FC<{text?: string}> = ({text = 'Recreation — not an original document'}) => (
  <div style={{position: 'absolute', right: 40, top: 34, fontFamily: F.body, fontWeight: 700, fontSize: 20, color: '#fff',
    backgroundColor: 'rgba(179,53,43,0.85)', padding: '4px 12px', borderRadius: 3, letterSpacing: 0.5}}>
    {text}
  </div>
);

const ROMAN: Record<string, string> = {'ACT I': 'I', 'ACT II': 'II', 'ACT III': 'III', 'ACT IV': 'IV', 'ACT V · EPILOGUE': 'V'};

/** Act card: a red block wipes across, the act number and title rise in, a large ghost numeral drifts behind. */
export const ActCard: React.FC<{num: string; title: string}> = ({num, title}) => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const wipeIn = tween(frame, 0, 14, 0, 1, easeMask);
  const wipeOut = tween(frame, 12, 28, 0, 1, easeMask);
  const rule = tween(frame, 18, 40, 0, 1, ease);
  const out = interpolate(frame, [d - 10, d], [1, 0], clamp);
  const drift = useLinear();
  return (
    <Paper>
      <AbsoluteFill style={{opacity: out}}>
        <div style={{position: 'absolute', right: 60 - drift * 50, top: -40, fontFamily: F.title, fontWeight: 900, fontSize: 900, lineHeight: 1,
          color: `rgba(43,34,28,${0.07 * tween(frame, 16, 40, 0, 1)})`}}>{ROMAN[num] ?? ''}</div>
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div style={{fontFamily: F.label, fontWeight: 900, fontSize: 54, color: C.red, letterSpacing: 14}}><Rise text={num} delay={16} /></div>
          <div style={{width: 620 * rule, height: 4, backgroundColor: C.ink, margin: '18px 0 26px'}} />
          <div style={{fontFamily: F.title, fontWeight: 900, fontSize: 104, color: C.ink, textAlign: 'center', lineHeight: 1.05}}><Rise text={title} delay={22} stagger={3} dur={24} /></div>
        </AbsoluteFill>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 0, bottom: 0, left: `${wipeOut * 100}%`, width: `${(wipeIn - wipeOut) * 100}%`, backgroundColor: C.red}} />
    </Paper>
  );
};

export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useFade(1, 14);
  const s = interpolate(frame, [0, 120], [1.05, 1], {extrapolateRight: 'clamp'});
  const rule = tween(frame, 24, 50, 0, 1, ease);
  return (
    <Paper color="#e4d3ad">
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: a, transform: `scale(${s})`}}>
        <div style={{fontFamily: F.title, fontStyle: 'italic', fontSize: 132, color: C.ink, lineHeight: 1}}><Rise text="The Accidental Radical" delay={8} stagger={4} dur={28} /></div>
        <div style={{width: 520 * rule, height: 5, backgroundColor: C.red, margin: '34px 0 28px'}} />
        <div style={{fontFamily: F.label, fontWeight: 900, fontSize: 40, color: C.ink, letterSpacing: 6}}><Rise text="GED 103 / CS-1103" delay={34} /></div>
        <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 32, color: C.ink, marginTop: 14, letterSpacing: 3}}><Rise text="AY 2026–2027" delay={40} /></div>
      </AbsoluteFill>
    </Paper>
  );
};

/** Over the whole film: fine film grain (a fixed tile per frame) and the black fades at the open and close. */
export const Grade: React.FC<{total: number}> = ({total}) => {
  const frame = useCurrentFrame();
  const fade = Math.max(interpolate(frame, [0, 30], [1, 0], clamp), interpolate(frame, [total - 45, total - 1], [0, 1], clamp));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile(`fx/grain_${frame % 8}.png`)})`, backgroundPosition: `${(frame * 137) % 512}px ${(frame * 251) % 512}px`,
        mixBlendMode: 'overlay', opacity: 0.16}} />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: fade}} />
    </AbsoluteFill>
  );
};
