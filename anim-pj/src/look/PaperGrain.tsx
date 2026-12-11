import {AbsoluteFill} from 'remotion';

// Subtle paper grain over the whole frame. The noise has a fixed seed, so every render is identical.
export const PaperGrain: React.FC<{opacity?: number}> = ({opacity = 0.12}) => (
  <AbsoluteFill style={{mixBlendMode: 'multiply', opacity, pointerEvents: 'none'}}>
    <svg width="100%" height="100%">
      <filter id="paper-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={7} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#paper-grain)" />
    </svg>
  </AbsoluteFill>
);
