import {INK, Line, Part} from './ink';

// Things the characters hold. (0, 40) is the palm of the hand.

export const Suitcase: React.FC = () => (
  <>
    <path d="M-30 62 C-30 26 30 26 30 62" fill="none" stroke={INK} strokeWidth={17} />
    <path d="M-30 62 C-30 26 30 26 30 62" fill="none" stroke="#6b4a2e" strokeWidth={6} />
    <Part id="suitcase" d="M-92 60 H92 V184 H-92 Z" fill="#8a5d38" light="#b98a58">
      <Line d="M-56 60 V184" w={11} color="#5c3b22" />
      <Line d="M56 60 V184" w={11} color="#5c3b22" />
      <Line d="M-92 96 H92" w={3} />
    </Part>
    <Part id="clasp" d="M-13 84 H13 V108 H-13 Z" fill="#c9a653" light="#f0d891" ink={6} />
  </>
);

/** A steel-nib pen for a hand that points forward in the side view. The nib is at (66, 96). */
export const Pen: React.FC = () => (
  <>
    <path d="M-96 -6 L38 78" stroke={INK} strokeWidth={17} strokeLinecap="round" />
    <path d="M-96 -6 L38 78" stroke="#a8643a" strokeWidth={8} strokeLinecap="round" />
    <path d="M44 72 L66 96 L34 86 Z" fill="#b9b3a6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </>
);

/** A long thin stick for pointing at the board. */
export const Pointer: React.FC = () => (
  <>
    <path d="M6 0 L-10 250" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d="M6 0 L-10 250" stroke="#a97b4c" strokeWidth={6} strokeLinecap="round" />
  </>
);

export const Book: React.FC<{color?: string}> = ({color = '#7c2f28'}) => (
  <>
    <Part id="book" d="M-58 4 H58 V92 H-58 Z" fill={color} light="#cdb389" ink={8} />
    <Part id="pages" d="M-50 80 H58 V92 H-50 Z" fill="#f3ead2" ink={5} />
  </>
);

/** A loose sheet or a small newspaper. */
export const Sheet: React.FC<{title?: string}> = ({title}) => (
  <>
    <Part id="sheet" d="M-74 6 H74 V196 H-74 Z" fill="#efe3c4" ink={7} shade={0.15}>
      {[70, 94, 118, 142, 166].map((y) => <Line key={y} d={`M-54 ${y} H54`} w={4} color="rgba(50,32,24,0.55)" />)}
    </Part>
    {title ? <text x={0} y={48} textAnchor="middle" fontFamily="Baskerville, serif" fontWeight={700} fontSize={22} fill={INK}>{title}</text> : <Line d="M-54 40 H54" w={9} />}
  </>
);

export const Hoe: React.FC = () => (
  <>
    <path d="M0 -150 V330" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M0 -150 V330" stroke="#a97b4c" strokeWidth={10} strokeLinecap="round" />
    <Part id="blade" d="M-92 318 L10 310 V346 L-84 372 Z" fill="#8d8a86" light="#d0cdc8" ink={8} />
  </>
);

export const Wreath: React.FC = () => (
  <g transform="translate(0 70)">
    <circle r={108} fill="none" stroke={INK} strokeWidth={64} /><circle r={108} fill="none" stroke="#4e6b3a" strokeWidth={48} />
    {Array.from({length: 14}, (_, i) => <circle key={i} cx={108 * Math.cos((i / 14) * 2 * Math.PI)} cy={108 * Math.sin((i / 14) * 2 * Math.PI)} r={17} fill={['#f3e9d0', '#d9b457', '#a12a22'][i % 3]} stroke={INK} strokeWidth={6} />)}
    <Part id="ribbon" d="M-70 74 L70 74 L70 118 L-70 118 Z" fill="#f3e9d0" ink={7} />
  </g>
);
