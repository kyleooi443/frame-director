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

/** A dark wooden desk, drawn once on a canvas with a fixed seed: planks, grain, a few worn patches. */
const DESK = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d')!;
  let seed = 41;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 6; i++) {
    const y = i * 172;
    const tone = 52 + rnd() * 14;
    g.fillStyle = `rgb(${tone + 22},${tone - 4},${tone - 26})`;
    g.fillRect(0, y, 1024, 172);
    for (let k = 0; k < 70; k++) {
      const yy = y + rnd() * 172;
      g.strokeStyle = `rgba(${20 + rnd() * 20},${10 + rnd() * 10},4,${0.15 + rnd() * 0.25})`;
      g.lineWidth = 0.6 + rnd() * 2.2;
      g.beginPath();
      g.moveTo(0, yy);
      for (let x = 0; x <= 1024; x += 64) g.lineTo(x, yy + Math.sin(x / (90 + rnd() * 60) + k) * (2 + rnd() * 5));
      g.stroke();
    }
    g.fillStyle = 'rgba(10,5,2,0.8)';
    g.fillRect(0, y + 170, 1024, 3);
  }
  return c.toDataURL('image/jpeg', 0.88);
})();

/**
 * Parchment lying on a desk under a warm lamp: the shot is an insert in a film, not a slide. The camera rises
 * slowly over the sheet (a few degrees of tilt), the desk shows past the far edge, and the near and far edges
 * fall out of focus. `flat` keeps the old straight-on page (for cards that fill the frame).
 */
export const Paper: React.FC<{color?: string; children?: React.ReactNode; flat?: boolean}> = ({color = C.paper, children, flat}) => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const p = ease(Math.min(1, frame / Math.max(1, d - 1)));
  const sheet = (
    <AbsoluteFill style={{backgroundColor: color, boxShadow: flat ? undefined : '0 50px 110px rgba(0,0,0,0.65), 0 0 0 1px rgba(60,40,20,0.35)'}}>
      <svg width="1920" height="1080" style={{position: 'absolute', opacity: 0.35, mixBlendMode: 'multiply'}}>
        <filter id="fibre">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves="4" seed="7" />
          <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.6 0" />
        </filter>
        <rect width="1920" height="1080" filter="url(#fibre)" />
      </svg>
      <KeyLight />
      {children}
      <Vignette strength={flat ? 0.45 : 0.3} />
    </AbsoluteFill>
  );
  if (flat) return sheet;
  return (
    <AbsoluteFill style={{backgroundColor: '#24160c', backgroundImage: `url(${DESK})`, backgroundSize: '1200px 1200px', backgroundPosition: `${-80 + 40 * p}px ${-60 - 30 * p}px`}}>
      <AbsoluteFill style={{transform: `perspective(2400px) rotateX(${12 - 4 * p}deg) rotateZ(${-1.4 + 1.6 * p}deg) scale(${0.97 + 0.05 * p})`, transformOrigin: '50% 64%'}}>
        {sheet}
      </AbsoluteFill>
      {/* the lamp: a warm pool of light on the sheet, the desk falling off into shadow */}
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'soft-light',
        background: 'radial-gradient(ellipse 60% 70% at 42% 40%, rgba(255,214,150,0.7), rgba(255,214,150,0) 65%)'}} />
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 85% 90% at 48% 46%, rgba(0,0,0,0) 55%, rgba(12,6,2,0.5) 100%)'}} />
      <TiltShift />
    </AbsoluteFill>
  );
};

/** Depth of field for desk inserts: the far and near edges of the frame go soft. */
export const TiltShift: React.FC<{px?: number}> = ({px = 5}) => {
  const mask = 'linear-gradient(180deg, black 0%, transparent 16%, transparent 84%, black 100%)';
  return <AbsoluteFill style={{pointerEvents: 'none', backdropFilter: `blur(${px}px)`, WebkitBackdropFilter: `blur(${px}px)`, maskImage: mask, WebkitMaskImage: mask}} />;
};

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
    <div style={{position: 'absolute', right: 96 - x, top: 60, transform: `skewX(-12deg) scale(${s})`, transformOrigin: 'right center', backgroundColor: C.yellow,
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
    <div style={{position: 'absolute', left: 96, top: 54, opacity: a, fontFamily: F.body, fontWeight: 600, fontSize: 20, color: 'rgba(43,34,28,0.75)',
      backgroundColor: 'rgba(240,230,205,0.7)', padding: '3px 10px', borderRadius: 3}}>
      {text}
    </div>
  );
};

/** Marks a graphic we made, so nobody mistakes it for an original document. Sits under the credit line, clear of the year tag. */
export const Recreation: React.FC<{text?: string}> = ({text = 'Recreation — not an original document'}) => (
  <div style={{position: 'absolute', left: 96, top: 96, fontFamily: F.body, fontWeight: 700, fontSize: 20, color: '#fff',
    backgroundColor: 'rgba(179,53,43,0.85)', padding: '4px 12px', borderRadius: 3, letterSpacing: 0.5}}>
    {text}
  </div>
);

const GOLD = '#c9a45c';
const IVORY = '#efe6d2';

/** Dark film-title ground: warm black with a slow drift of haze and a faint lamp glow. */
const Night: React.FC<{children: React.ReactNode}> = ({children}) => {
  const p = useLinear();
  return (
    <AbsoluteFill style={{backgroundColor: '#0b0907'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 55% 45% at ${44 + 10 * p}% ${46 - 4 * p}%, rgba(201,164,92,0.16), rgba(0,0,0,0) 70%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 35% 30% at ${70 - 20 * p}% 70%, rgba(150,60,30,0.08), rgba(0,0,0,0) 70%)`}} />
      {children}
    </AbsoluteFill>
  );
};

/** A line of title type revealed left to right behind a soft edge while its tracking tightens, as film titles do. */
const Reveal: React.FC<{children: React.ReactNode; delay: number; dur?: number; track?: [number, number]; style: React.CSSProperties}> = ({children, delay, dur = 34, track = [0.14, 0.04], style}) => {
  const frame = useCurrentFrame() - delay;
  const k = tween(frame, 0, dur, 0, 1, ease);
  const edge = -10 + 130 * k;
  const mask = `linear-gradient(90deg, black ${edge - 10}%, transparent ${edge}%)`;
  return (
    <div style={{...style, letterSpacing: `${track[0] + (track[1] - track[0]) * k}em`, maskImage: mask, WebkitMaskImage: mask, opacity: frame < 0 ? 0 : 1, whiteSpace: 'nowrap'}}>{children}</div>
  );
};

/** Act card: a chapter title on black, gold rules opening from the centre, the title revealed in Bodoni. */
export const ActCard: React.FC<{num: string; title: string}> = ({num, title}) => {
  const frame = useCurrentFrame();
  const rule = tween(frame, 6, 40, 0, 1, ease);
  const drift = useLinear();
  return (
    <Night>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', transform: `scale(${1.03 - 0.03 * drift})`}}>
        <Reveal delay={4} dur={26} track={[0.6, 0.42]} style={{fontFamily: F.label, fontWeight: 700, fontSize: 34, color: GOLD}}>{num}</Reveal>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, margin: '26px 0 30px'}}>
          <div style={{width: 300 * rule, height: 1.5, background: `linear-gradient(90deg, rgba(201,164,92,0), ${GOLD})`}} />
          <div style={{width: 9, height: 9, transform: 'rotate(45deg)', backgroundColor: GOLD, opacity: rule}} />
          <div style={{width: 300 * rule, height: 1.5, background: `linear-gradient(90deg, ${GOLD}, rgba(201,164,92,0))`}} />
        </div>
        <Reveal delay={12} style={{fontFamily: F.title, fontWeight: 500, fontSize: 118, color: IVORY, lineHeight: 1.05}}>{title}</Reveal>
      </AbsoluteFill>
    </Night>
  );
};

/** Opening title: the name in Bodoni italic, a slow light passing across the letters. */
export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = useLinear();
  const shine = -40 + 180 * tween(frame, 30, 110, 0, 1, ease);
  const rule = tween(frame, 26, 60, 0, 1, ease);
  return (
    <Night>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', transform: `scale(${1.04 - 0.04 * drift})`}}>
        <Reveal delay={8} dur={44} track={[0.06, 0.0]} style={{fontFamily: F.title, fontStyle: 'italic', fontWeight: 500, fontSize: 150, lineHeight: 1.1,
          backgroundImage: `linear-gradient(100deg, ${IVORY} ${shine - 12}%, #fff8e8 ${shine - 4}%, #ffffff ${shine}%, #fff8e8 ${shine + 4}%, ${IVORY} ${shine + 12}%)`,
          WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', padding: '0 20px'}}>The Accidental Radical</Reveal>
        <div style={{width: 560 * rule, height: 1.5, background: `linear-gradient(90deg, rgba(201,164,92,0), ${GOLD}, rgba(201,164,92,0))`, margin: '30px 0 30px'}} />
        <Reveal delay={40} dur={26} track={[0.5, 0.36]} style={{fontFamily: F.label, fontWeight: 700, fontSize: 30, color: GOLD}}>GED 103 / CS-1103</Reveal>
        <Reveal delay={48} dur={26} track={[0.4, 0.3]} style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 30, color: 'rgba(239,230,210,0.75)', marginTop: 14}}>AY 2026–2027</Reveal>
      </AbsoluteFill>
    </Night>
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
