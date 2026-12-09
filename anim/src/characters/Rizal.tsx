import {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';
import {PaperGrain} from '../look/PaperGrain';

// José Rizal as flat 2D ink-and-airbrush art, drawn from the prompt in docs/characters/prompts.md.
// Each figure is about 960 units tall: x = 0 is its center line, y = 0 the top of the hair, y = 960 the soles.

const INK = '#17100e';
const COLOR = {
  hair: '#2a1e18', band: '#6b4f3a', coat: '#463a34', coatLight: '#85705f', lapel: '#51443d', waistcoat: '#66543f',
  trousers: '#39302c', shoe: '#241d1b', shirt: '#f1ebdc', tie: '#9c8b5e', hand: '#f4efe4', face: '#fbf9f6',
  lavender: '#a9a3b4', mustache: '#54463f',
};

// Clip paths need ids that are unique on the page, so every id is prefixed with the view's name.
const View = createContext('front');

/** One inked part: flat color, light sliver on the upper-right edge, soft shade at the lower left, uneven outline. */
const Part: React.FC<{id: string; d: string; fill: string; light?: string; ink?: number; shade?: number; children?: React.ReactNode}> = ({
  id, d, fill, light, ink = 10, shade = 0.5, children,
}) => {
  const clip = `${useContext(View)}-${id}`;
  return (
    <g data-part={id}>
      <clipPath id={clip}><path d={d} /></clipPath>
      {/* The ink sits a little low and left, so the line is heavier on the shadow side and bottom edges. */}
      <path d={d} fill={INK} stroke={INK} strokeWidth={ink} strokeLinejoin="round" transform={`translate(${-ink * 0.25} ${ink * 0.35})`} />
      <g clipPath={`url(#${clip})`}>
        <path d={d} fill={light ?? fill} />
        <path d={d} fill={fill} transform={light ? `translate(${-ink * 0.85} ${ink * 0.85})` : undefined} />
        <path d={d} fill="url(#shade)" opacity={shade} />
        {children}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={ink} strokeLinejoin="round" />
    </g>
  );
};

/** Thin interior ink line: folds, seams, creases. */
const Line: React.FC<{d: string; w?: number; color?: string}> = ({d, w = 4, color = INK}) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);

const Mirror: React.FC<{children: React.ReactNode}> = ({children}) => <g transform="scale(-1 1)">{children}</g>;

const Legs: React.FC = () => (
  <>
    {/* Shadow inside the coat, so its front opening never shows the background. */}
    <path d="M-80 660 H80 V778 H-80 Z" fill={INK} />
    {(['R', 'L'] as const).map((side) => (
      <g key={side} transform={side === 'L' ? 'translate(122 0)' : undefined}>
        <Part id={`shoe_${side}`} d="M-110 908 C-122 930 -124 958 -102 960 L-22 960 C-4 958 -6 930 -14 908 Z" fill={COLOR.shoe} light="#5a4c46" />
        <Part id={`leg_${side}`} d="M-108 730 L-14 730 C-12 800 -14 870 -18 920 C-46 930 -82 930 -106 920 C-110 860 -110 800 -108 730 Z" fill={COLOR.trousers}>
          <Line d="M-60 800 C-58 840 -60 880 -62 916" w={3} />
          <Line d="M-104 884 C-92 892 -82 894 -72 892" />
          <Line d="M-20 866 C-28 874 -36 878 -44 878" />
        </Part>
      </g>
    ))}
  </>
);

/** Arm hanging on the viewer's left. `back` drops the thumb line. */
const Arm: React.FC<{id: string; back?: boolean}> = ({id, back}) => (
  <>
    <Part id={`hand_${id}`} d="M-192 642 C-204 672 -202 712 -174 716 C-148 718 -138 688 -142 642 Z" fill={COLOR.hand} shade={0.35} ink={9}>
      {back ? null : <Line d="M-160 664 C-152 676 -152 690 -160 700" />}
    </Part>
    <Part id={`cuff_${id}`} d="M-197 630 L-137 630 L-139 656 C-156 662 -180 662 -196 656 Z" fill={COLOR.shirt} shade={0.35} ink={8} />
    <Part
      id={`sleeve_${id}`}
      d="M-104 362 C-146 358 -170 382 -174 426 C-180 500 -194 566 -200 632 C-182 644 -150 644 -134 636 C-128 566 -114 500 -106 440 Z"
      fill={COLOR.coat}
      light={COLOR.coatLight}
    >
      <Line d="M-180 506 C-166 516 -152 518 -140 512" />
      <Line d="M-184 528 C-172 534 -162 535 -152 531" w={3} />
      <Line d="M-122 494 C-130 502 -138 506 -146 506" w={3} />
      <Line d="M-192 604 C-178 612 -164 613 -150 608" w={3} />
    </Part>
  </>
);

const FrontBody: React.FC = () => (
  <>
    <Legs />
    <Part
      id="coat"
      d="M0 338 L-70 344 C-112 350 -130 368 -134 400 C-140 500 -142 620 -154 764 C-110 786 -62 790 -24 780 C-14 740 -4 704 8 668 C16 704 28 744 38 780 C74 790 114 786 154 764 C142 620 140 500 134 400 C130 368 112 350 70 344 Z"
      fill={COLOR.coat}
      light={COLOR.coatLight}
    >
      <Line d="M4 556 C6 594 8 632 8 668" w={5} />
      <Line d="M-118 660 L-62 668" w={5} />
      <Line d="M118 660 L70 668" w={5} />
      <Line d="M-6 584 C-34 590 -58 602 -74 618" />
      <Line d="M-8 602 C-28 610 -44 622 -54 636" w={3} />
      <Line d="M24 586 C50 592 72 602 88 616" />
      <Line d="M-128 470 C-120 490 -114 504 -106 514" w={3} />
      <Line d="M128 470 C120 490 114 504 106 514" w={3} />
    </Part>
    <Part id="waistcoat" d="M-62 338 L62 338 C58 420 34 500 4 560 C-28 500 -56 420 -62 338 Z" fill={COLOR.waistcoat} ink={7}>
      <circle cx={4} cy={498} r={5} fill={INK} />
      <circle cx={4} cy={524} r={5} fill={INK} />
    </Part>
    <Part id="shirt" d="M-48 338 L48 338 C42 390 24 440 3 476 C-20 440 -42 390 -48 338 Z" fill={COLOR.shirt} shade={0.4} ink={6} />
    <Part id="tie" d="M-13 394 L15 394 L24 452 L4 482 L-18 452 Z" fill={COLOR.tie} light="#c3b486" ink={6}>
      <Line d="M2 410 C-2 430 -2 446 2 464" w={3} />
    </Part>
    <Part id="tie_knot" d="M-18 372 L20 372 L13 398 L-11 398 Z" fill={COLOR.tie} light="#c3b486" ink={6} />
    <Part id="collar_R" d="M-52 340 L-14 378 L-34 412 L-58 372 Z" fill={COLOR.shirt} shade={0.4} ink={6} />
    <Part id="collar_L" d="M52 340 L16 378 L36 412 L58 372 Z" fill={COLOR.shirt} shade={0.2} ink={6} />
    {/* Notched lapels: the collar piece ends in a step above the lapel point. */}
    <Part id="lapel_R" d="M-60 342 L-92 398 L-74 410 L-104 426 C-84 486 -40 534 4 566 C-28 500 -54 424 -60 342 Z" fill={COLOR.lapel} light={COLOR.coatLight} ink={7} />
    <Part id="lapel_L" d="M60 342 L92 398 L74 410 L104 426 C86 486 46 534 4 566 C34 500 56 424 60 342 Z" fill={COLOR.lapel} light={COLOR.coatLight} ink={7} />
    <circle cx={12} cy={588} r={8} fill={COLOR.coatLight} stroke={INK} strokeWidth={5} />
    <circle cx={14} cy={626} r={8} fill={COLOR.coatLight} stroke={INK} strokeWidth={5} />
    <Arm id="R" />
    <Mirror><Arm id="L" /></Mirror>
  </>
);

const BackBody: React.FC = () => (
  <>
    <Legs />
    <Part
      id="coat"
      d="M0 336 L-70 344 C-112 350 -130 368 -134 400 C-140 500 -142 620 -154 764 C-100 788 -40 790 0 786 C40 790 100 788 154 764 C142 620 140 500 134 400 C130 368 112 350 70 344 Z"
      fill={COLOR.coat}
      light={COLOR.coatLight}
    >
      <Line d="M0 392 C-3 480 3 560 0 640" />
      <Line d="M0 640 C-5 690 -5 740 -8 790" w={7} />
      <Line d="M-128 408 C-92 440 -82 520 -86 600" w={3} />
      <Line d="M128 408 C92 440 82 520 86 600" w={3} />
      <Line d="M-118 578 C-92 590 -66 592 -44 586" />
      <Line d="M118 578 C92 590 66 592 44 586" />
      <Line d="M-104 600 C-88 606 -74 607 -60 604" w={3} />
    </Part>
    <Part id="shirt_collar" d="M-62 330 L62 330 L64 362 C24 374 -24 374 -64 362 Z" fill={COLOR.shirt} shade={0.4} ink={7} />
    <Part id="coat_collar" d="M-76 350 C-28 368 28 368 76 350 L84 382 C30 402 -30 402 -84 382 Z" fill={COLOR.lapel} light={COLOR.coatLight} ink={7} />
    <Arm id="L" back />
    <Mirror><Arm id="R" back /></Mirror>
  </>
);

// The side view shows his left side, so he faces the viewer's left.
const SideBody: React.FC = () => (
  <>
    <Part id="shoe" d="M-92 908 C-122 918 -140 936 -138 960 L34 960 C44 940 42 924 36 908 Z" fill={COLOR.shoe} light="#5a4c46" />
    <Part id="leg" d="M-66 730 L62 730 C58 800 48 870 42 920 C6 930 -44 930 -72 920 C-70 860 -68 800 -66 730 Z" fill={COLOR.trousers}>
      <Line d="M-20 806 C-22 846 -24 884 -26 916" w={3} />
      <Line d="M40 880 C28 888 16 890 4 887" />
    </Part>
    <Part
      id="coat"
      d="M-34 338 C-78 356 -98 398 -100 452 C-100 560 -106 664 -114 762 C-60 788 62 790 122 764 C112 660 106 560 104 460 C102 398 88 358 50 340 Z"
      fill={COLOR.coat}
      light={COLOR.coatLight}
    >
      <Line d="M-70 560 C-74 630 -78 700 -80 776" w={4} />
      <Line d="M-58 664 L-12 670" w={5} />
      <Line d="M98 560 C82 574 64 580 48 578" />
      <Line d="M-96 574 C-84 584 -70 588 -56 586" w={3} />
    </Part>
    <Part id="shirt" d="M-70 340 L-20 340 C-40 392 -64 440 -92 470 C-96 430 -92 380 -70 340 Z" fill={COLOR.shirt} shade={0.4} ink={6} />
    <Part id="tie" d="M-84 378 L-64 384 C-72 418 -82 446 -96 466 C-100 434 -96 402 -84 378 Z" fill={COLOR.tie} light="#c3b486" ink={6} />
    <Part id="lapel" d="M-22 342 L-14 396 L-32 406 L-12 424 C-28 486 -62 534 -100 566 C-98 530 -96 500 -92 468 C-62 440 -40 392 -22 342 Z" fill={COLOR.lapel} light={COLOR.coatLight} ink={7} />
    <Part id="hand_L" d="M-26 644 C-40 672 -38 712 -10 716 C18 718 30 690 28 644 Z" fill={COLOR.hand} shade={0.35} ink={9}>
      <Line d="M-12 664 C-20 676 -20 690 -12 702" />
    </Part>
    <Part id="cuff_L" d="M-33 630 L35 630 L33 656 C14 663 -14 663 -31 656 Z" fill={COLOR.shirt} shade={0.35} ink={8} />
    <Part
      id="sleeve_L"
      d="M-32 408 C-30 364 46 362 52 410 C58 490 48 566 40 634 C20 646 -18 646 -38 634 C-40 566 -42 490 -32 408 Z"
      fill={COLOR.coat}
      light={COLOR.coatLight}
    >
      <Line d="M50 500 C34 512 18 516 4 512" />
      <Line d="M50 522 C38 530 26 533 14 530" w={3} />
      <Line d="M-36 604 C-20 612 -4 613 10 609" w={3} />
    </Part>
  </>
);

/** Two or three loose strands standing up at the part, which is near x = 62, y = 14. */
const Strands: React.FC = () => (
  <g fill={COLOR.hair} stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <path d="M46 20 C46 -6 36 -22 18 -30 C44 -28 62 -10 64 18 Z" />
    <path d="M56 20 C60 -10 80 -28 106 -28 C88 -16 78 2 76 22 Z" />
    <path d="M70 24 C84 4 104 0 124 8 C106 10 94 18 88 32 Z" />
  </g>
);

const HALF_MUSTACHE = 'M0 257 C15 245 40 247 57 258 C70 266 86 271 87 281 C86 290 72 291 60 287 C40 280 20 277 0 281';
const Eye: React.FC<{x: number; w?: number}> = ({x, w = 1}) => (
  <g transform={`translate(${x} 224) scale(${w} 1)`}>
    <path d="M-17 -1 C-16 13 16 13 17 -1 Z" fill={INK} />
    <Line d="M-23 1 C-10 -6 10 -6 23 1" w={8} />
  </g>
);

/** White mask face with lavender-grey airbrushing over the lower half and under the jaw. */
const Face: React.FC<{d: string; glow: [number, number]}> = ({d, glow}) => (
  <Part id="face" d={d} fill={COLOR.face} shade={0} ink={11}>
    <path d={d} fill={COLOR.lavender} />
    <ellipse cx={glow[0]} cy={glow[1]} rx={146} ry={124} fill={COLOR.face} filter="url(#airbrush)" />
  </Part>
);

const FrontHead: React.FC = () => (
  <>
    <Strands />
    <Part
      id="hair"
      d="M-146 306 C-178 262 -190 178 -178 118 C-164 50 -104 2 -24 0 C10 -1 42 4 62 16 C120 14 168 60 178 124 C190 182 178 262 146 306 C100 340 -100 340 -146 306 Z"
      fill={COLOR.hair}
      light={COLOR.band}
      ink={12}
      shade={0.6}
    >
      <path d="M42 40 C-28 20 -104 44 -142 124 C-98 70 -26 48 38 62 Z" fill={COLOR.band} />
      <path d="M36 76 C-22 66 -78 80 -116 124 C-74 96 -22 86 34 90 Z" fill={COLOR.band} opacity={0.7} />
      <path d="M98 42 C132 60 152 94 158 142 C140 102 118 76 90 62 Z" fill={COLOR.band} opacity={0.85} />
      <Line d="M62 16 C54 42 54 70 62 100" w={6} />
      <Line d="M50 70 C-14 56 -80 70 -130 128" w={3} />
      <Line d="M-160 150 C-164 200 -158 244 -146 284" w={4} />
      <Line d="M162 156 C166 204 160 246 148 284" w={4} />
    </Part>
    <Face
      d="M-130 184 C-122 146 -88 132 -48 126 C-4 119 40 116 62 94 C84 120 122 134 132 184 C136 196 148 204 151 224 C156 306 92 366 0 366 C-92 366 -156 306 -151 224 C-148 204 -134 196 -130 184 Z"
      glow={[16, 198]}
    />
    <Eye x={-46} />
    <Eye x={50} />
    <g transform="translate(2 0)">
      <path
        d={`${HALF_MUSTACHE} C-20 277 -40 280 -60 287 C-72 291 -86 290 -87 281 C-86 271 -70 266 -57 258 C-40 247 -15 245 0 257 Z`}
        fill={COLOR.mustache} stroke={INK} strokeWidth={6} strokeLinejoin="round"
      />
      <Line d="M-50 268 C-36 264 -24 265 -12 269" w={3} color="#7d6a5f" />
      <Line d="M50 268 C36 264 24 265 12 269" w={3} color="#7d6a5f" />
    </g>
  </>
);

const SideHead: React.FC = () => (
  <>
    <g transform="translate(-78 4)"><Strands /></g>
    <Part
      id="hair"
      d="M-124 150 C-150 96 -124 30 -50 8 C50 -16 146 24 172 112 C190 188 178 274 136 346 C96 358 50 352 20 330 L-60 200 Z"
      fill={COLOR.hair}
      light={COLOR.band}
      ink={12}
      shade={0.6}
    >
      <path d="M-64 52 C20 4 122 44 144 130 C112 76 30 40 -64 52 Z" fill={COLOR.band} />
      <path d="M-58 92 C22 54 92 92 118 162 C82 112 24 82 -58 92 Z" fill={COLOR.band} opacity={0.7} />
      <Line d="M-18 28 C-60 44 -92 78 -104 118" w={4} />
      <Line d="M76 190 C100 230 104 290 92 344" w={4} />
      <Line d="M120 180 C138 226 138 286 122 340" w={4} />
    </Part>
    <Face
      d="M-120 148 C-150 164 -166 196 -167 232 C-168 310 -108 366 -24 366 C30 366 70 346 92 312 C72 304 62 286 60 258 C58 226 50 200 26 184 C-14 164 -70 168 -120 148 Z"
      glow={[-40, 204]}
    />
    <Eye x={-112} w={0.8} />
    <path
      d="M-168 261 C-150 246 -124 248 -107 259 C-94 267 -79 272 -78 281 C-79 290 -93 291 -105 287 C-126 280 -146 278 -163 282 C-180 282 -180 267 -168 261 Z"
      fill={COLOR.mustache} stroke={INK} strokeWidth={6} strokeLinejoin="round"
    />
  </>
);

const BackHead: React.FC = () => (
  <>
    <Mirror><Strands /></Mirror>
    <Part
      id="hair"
      d="M-62 16 C-42 4 -10 -1 24 0 C104 2 164 50 178 118 C190 182 178 262 136 322 C118 346 98 352 84 346 C62 360 40 360 22 350 C4 362 -22 360 -38 350 C-58 360 -84 356 -98 344 C-116 344 -128 334 -138 318 C-178 262 -190 182 -178 124 C-168 60 -120 14 -62 16 Z"
      fill={COLOR.hair}
      light={COLOR.band}
      ink={12}
      shade={0.6}
    >
      <path d="M-44 56 C30 10 118 46 148 138 C106 78 30 46 -44 56 Z" fill={COLOR.band} />
      <path d="M-34 98 C28 60 86 94 112 156 C76 114 24 88 -34 98 Z" fill={COLOR.band} opacity={0.7} />
      <Line d="M-62 16 C-50 40 -40 58 -34 84" w={6} />
      <Line d="M-96 170 C-108 230 -106 290 -98 340" w={4} />
      <Line d="M-36 190 C-42 250 -42 300 -38 346" w={4} />
      <Line d="M26 190 C30 250 28 300 22 346" w={4} />
      <Line d="M92 180 C100 240 98 296 86 342" w={4} />
    </Part>
  </>
);

export type RizalView = 'front' | 'side' | 'back';

/** Place inside an <svg> that also holds <InkDefs />. */
export const Rizal: React.FC<{view: RizalView}> = ({view}) => (
  <View.Provider value={view}>
    <g filter="url(#hand)">
      {view === 'front' ? <><FrontBody /><FrontHead /></> : null}
      {view === 'side' ? <><SideBody /><SideHead /></> : null}
      {view === 'back' ? <><BackBody /><BackHead /></> : null}
    </g>
  </View.Provider>
);

const InkDefs: React.FC = () => (
  <defs>
    <linearGradient id="shade" x1="0" y1="1" x2="0.6" y2="0.35">
      <stop offset="0" stopColor="#0d0712" stopOpacity="0.9" />
      <stop offset="1" stopColor="#0d0712" stopOpacity="0" />
    </linearGradient>
    <filter id="airbrush" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16" /></filter>
    {/* Bends every edge by a few pixels, like hand inking. The seed is fixed, so every render is identical. */}
    <filter id="hand" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={3} />
      <feDisplacementMap in="SourceGraphic" scale={7} xChannelSelector="R" yChannelSelector="G" />
      {/* Displacement leaves stair-stepped edges; this small blur smooths them. */}
      <feGaussianBlur stdDeviation="0.7" />
    </filter>
  </defs>
);

export const RizalSheet: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#dcdad6'}}>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <InkDefs />
      {(['front', 'side', 'back'] as const).map((view, i) => (
        <g key={view} transform={`translate(${420 + i * 540} 66)`}><Rizal view={view} /></g>
      ))}
    </svg>
    <PaperGrain />
  </AbsoluteFill>
);
