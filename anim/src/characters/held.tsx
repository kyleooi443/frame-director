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
