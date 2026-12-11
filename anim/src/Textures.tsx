import {AbsoluteFill} from 'remotion';

// Wood and paper surfaces, made once from fixed-seed noise by scripts/textures.sh. The film loads the pictures,
// because computing the noise again for every 4K frame is slow.

export const Wood: React.FC = () => (
  <AbsoluteFill>
    <svg width="100%" height="100%" viewBox="0 0 2160 1220">
      <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0016 0.09" numOctaves={5} seed={4} /><feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.07  0 0 0 0 0.03  2.6 0 0 0 -0.95" /></filter>
      <filter id="fine" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.5" numOctaves={3} seed={9} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 0.8  0 0 0 0 0.55  0.9 0 0 0 -0.36" /></filter>
      {Array.from({length: 6}, (_, i) => (
        <g key={i}>
          <rect y={i * 204} width={2160} height={204} fill={['#7d4f33', '#86573a', '#74482e', '#8a5b3c', '#7a4c31', '#82543a'][i]} />
          <g transform={`translate(${-(i * 313) % 700} 0)`}><rect y={i * 204} width={2900} height={204} filter="url(#grain)" /></g><rect y={i * 204} width={2160} height={204} filter="url(#fine)" opacity={0.5} />
          <rect y={i * 204} width={2160} height={5} fill="#170b07" /><rect y={i * 204 + 5} width={2160} height={4} fill="#c08a5e" opacity={0.5} />
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);

export const Paper: React.FC = () => (
  <AbsoluteFill style={{background: '#fbf6ea'}}>
    <svg width="100%" height="100%" viewBox="0 0 2160 1220">
      <filter id="cloud" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0032" numOctaves={5} seed={12} /><feColorMatrix values="0 0 0 0 0.62  0 0 0 0 0.42  0 0 0 0 0.18  1.5 0 0 0 -0.62" /></filter>
      <filter id="fiber" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.22 0.34" numOctaves={3} seed={3} /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.1  0.7 0 0 0 -0.28" /></filter>
      <filter id="spots" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves={2} seed={21} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.28  0 0 0 0 0.1  7 0 0 0 -4.9" /></filter>
      <radialGradient id="edge" r="0.72"><stop offset="0.62" stopColor="#8a5a26" stopOpacity="0" /><stop offset="1" stopColor="#8a5a26" stopOpacity="0.5" /></radialGradient>
      <rect width={2160} height={1220} filter="url(#cloud)" /><rect width={2160} height={1220} filter="url(#fiber)" /><rect width={2160} height={1220} filter="url(#spots)" opacity={0.35} /><rect width={2160} height={1220} fill="url(#edge)" />
    </svg>
  </AbsoluteFill>
);
