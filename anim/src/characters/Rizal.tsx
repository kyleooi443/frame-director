import type {Character} from './Figure';
import {Eyes, INK, Line, Mirror, Part, SideEar, Skull, type View} from './ink';

// José Rizal, about 1890. Drawn from File:Jose Rizal full.jpg (public domain, see licenses.csv):
// part on his left, a tall wave falling over the forehead, short sides with the ears showing,
// straight low brows, a thin short mustache, a high stand-up collar and a coat with braid-trimmed lapels.

const HAIR = '#231913';
const BAND = '#634936';
export type SuitColors = {coat: string; light: string; lapel: string; waistcoat: string; shirt: string; tie: string; tieLight: string; braid?: string; bow?: boolean};

const SUIT: SuitColors = {coat: '#463a34', light: '#85705f', lapel: '#51443d', waistcoat: '#66543f', shirt: '#f1ebdc', tie: '#a08f63', tieLight: '#c9ba8d', braid: '#8b7561'};

const FrontBody: React.FC<{c: SuitColors}> = ({c}) => (
  <>
    {/* Shadow inside the coat, so its opening never shows the background. */}
    <path d="M-60 660 H60 V770 H-60 Z" fill={INK} />
    <Part
      id="coat"
      d="M0 338 L-70 344 C-112 350 -130 368 -134 400 C-140 500 -142 620 -154 764 C-110 786 -62 790 -24 780 C-14 740 -4 704 8 668 C16 704 28 744 38 780 C74 790 114 786 154 764 C142 620 140 500 134 400 C130 368 112 350 70 344 Z"
      fill={c.coat} light={c.light}
    >
      <Line d="M4 566 C6 600 8 632 8 668" w={5} />
      <Line d="M-118 660 L-62 668" w={5} />
      <Line d="M118 660 L70 668" w={5} />
      <Line d="M-6 594 C-34 600 -58 610 -74 624" />
      <Line d="M-8 612 C-28 618 -44 628 -54 640" w={3} />
      <Line d="M24 596 C50 600 72 608 88 620" />
    </Part>
    <Part id="waistcoat" d="M-62 338 L62 338 C58 420 34 504 4 566 C-28 504 -56 420 -62 338 Z" fill={c.waistcoat} ink={7}>
      <circle cx={4} cy={524} r={5} fill={INK} />
      <circle cx={4} cy={546} r={4} fill={INK} />
    </Part>
    <Part id="shirt" d="M-48 338 L48 338 C42 400 24 460 3 500 C-20 460 -42 400 -48 338 Z" fill={c.shirt} shade={0.4} ink={6} />
    {c.bow ? null : (
      <Part id="tie" d="M-13 418 L15 418 L25 474 L4 506 L-19 474 Z" fill={c.tie} light={c.tieLight} ink={6}>
        <Line d="M2 432 C-3 452 -3 468 2 486" w={3} />
      </Part>
    )}
    <Part id="tie_knot" d={c.bow ? 'M0 404 L-44 386 L-44 430 L0 412 L46 430 L46 386 Z' : 'M-20 394 L22 394 L14 422 L-12 422 Z'} fill={c.tie} light={c.tieLight} ink={6} />
    {/* High stand-up collar with a gap at the front, as in the photo. */}
    <Part id="collar_R" d="M-58 332 L2 332 L-2 384 L-22 408 C-38 406 -50 400 -58 392 Z" fill={c.shirt} shade={0.35} ink={6} />
    <Part id="collar_L" d="M58 332 L2 332 L4 384 L24 408 C40 406 52 400 58 392 Z" fill={c.shirt} shade={0.15} ink={6} />
    <Lapel id="lapel_R" c={c} />
    <Mirror><Lapel id="lapel_L" c={c} /></Mirror>
    <circle cx={12} cy={596} r={8} fill={c.light} stroke={INK} strokeWidth={5} />
    <circle cx={14} cy={632} r={8} fill={c.light} stroke={INK} strokeWidth={5} />
  </>
);

/** Notched lapel: the collar piece ends in a step above the lapel point. Braid runs along the edge. */
const Lapel: React.FC<{id: string; c: SuitColors}> = ({id, c}) => (
  <Part id={id} d="M-60 342 L-91 392 L-74 407 L-101 421 C-84 486 -42 540 -2 572 C-32 504 -56 424 -60 342 Z" fill={c.lapel} light={c.light} ink={7}>
    {c.braid ? <Line d="M-62 358 L-80 391 L-61 406 L-88 425 C-74 478 -42 524 -8 556" w={5} color={c.braid} /> : null}
  </Part>
);

const BackBody: React.FC<{c: SuitColors}> = ({c}) => (
  <>
    <Part
      id="coat"
      d="M0 336 L-70 344 C-112 350 -130 368 -134 400 C-140 500 -142 620 -154 764 C-100 788 -40 790 0 786 C40 790 100 788 154 764 C142 620 140 500 134 400 C130 368 112 350 70 344 Z"
      fill={c.coat} light={c.light}
    >
      <Line d="M0 392 C-3 480 3 560 0 640" />
      <Line d="M0 640 C-5 690 -5 740 -8 790" w={7} />
      <Line d="M-128 408 C-92 440 -82 520 -86 600" w={3} />
      <Line d="M128 408 C92 440 82 520 86 600" w={3} />
      <Line d="M-118 578 C-92 590 -66 592 -44 586" />
      <Line d="M118 578 C92 590 66 592 44 586" />
    </Part>
    <Part id="shirt_collar" d="M-60 330 H60 L62 372 C24 382 -24 382 -62 372 Z" fill={c.shirt} shade={0.4} ink={7} />
    <Part id="coat_collar" d="M-78 360 C-28 376 28 376 78 360 L86 390 C30 410 -30 410 -86 390 Z" fill={c.lapel} light={c.light} ink={7} />
  </>
);

const SideBody: React.FC<{c: SuitColors}> = ({c}) => (
  <>
    <Part
      id="coat"
      d="M-34 338 C-78 356 -98 398 -100 452 C-100 560 -106 664 -114 762 C-60 788 62 790 122 764 C112 660 106 560 104 460 C102 398 88 358 50 340 Z"
      fill={c.coat} light={c.light}
    >
      <Line d="M-70 566 C-74 630 -78 700 -80 776" />
      <Line d="M-58 664 L-12 670" w={5} />
      <Line d="M98 560 C82 574 64 580 48 578" />
    </Part>
    <Part id="shirt" d="M-70 340 L-20 340 C-40 392 -64 444 -92 478 C-96 430 -92 380 -70 340 Z" fill={c.shirt} shade={0.4} ink={6} />
    <Part id="tie" d="M-90 396 L-68 400 C-74 430 -82 456 -97 478 C-102 448 -100 420 -90 396 Z" fill={c.tie} light={c.tieLight} ink={6} />
    <Part id="collar" d="M-84 330 L44 330 L40 362 C4 384 -40 396 -78 398 C-84 378 -86 352 -84 330 Z" fill={c.shirt} shade={0.35} ink={7} />
    <Part id="lapel" d="M40 356 C10 380 -16 388 -32 390 L-16 410 L-34 420 C-44 486 -70 536 -100 572 C-98 536 -97 506 -93 478 C-72 446 -62 420 -54 396 C-20 390 14 376 40 356 Z" fill={c.lapel} light={c.light} ink={7}>
      {c.braid ? <Line d="M-36 396 L-28 410 L-46 420 C-54 480 -74 520 -94 548" w={5} color={c.braid} /> : null}
    </Part>
  </>
);

const FrontHair: React.FC = () => (
  <Part
    id="hair"
    d="M-150 238 C-168 220 -182 196 -181 168 C-196 132 -188 92 -166 70 C-164 34 -126 2 -82 -4 C-48 -36 24 -42 66 -14 C86 -12 100 2 104 18 C144 24 172 62 175 108 C184 140 182 180 170 202 C164 220 158 230 150 238 C148 214 144 194 140 176 C136 146 128 122 113 108 C104 98 100 88 98 76 C82 102 48 112 16 116 C-8 138 -48 146 -78 128 C-94 122 -106 126 -116 136 C-130 150 -138 174 -140 190 C-142 208 -146 224 -150 238 Z"
    fill={HAIR} light={BAND} ink={12} shade={0.55}
  >
    {/* Painted highlights follow the wave from the part, over the crest and down the front lock. */}
    <path d="M98 30 C50 -10 -40 -12 -98 40 C-118 62 -128 88 -128 110 C-110 70 -70 36 -24 26 C16 18 62 20 98 30 Z" fill={BAND} />
    <path d="M96 62 C50 36 -8 40 -42 68 C-62 86 -70 104 -70 118 C-54 92 -24 74 8 70 C40 64 70 62 96 62 Z" fill={BAND} opacity={0.75} />
    <path d="M122 38 C148 54 162 84 164 122 C152 94 136 70 112 56 Z" fill={BAND} opacity={0.8} />
    <Line d="M104 18 C98 38 96 58 98 76" w={6} />
    <Line d="M96 46 C50 12 -30 16 -74 60 C-96 84 -104 108 -100 124" w={5} />
    <Line d="M96 64 C58 58 14 66 -8 86 C-24 100 -30 120 -26 136" w={4} />
    <Line d="M90 24 C50 -6 -20 -14 -66 8" w={3} />
    <Line d="M-166 70 C-152 92 -148 130 -156 172" w={4} />
    <Line d="M-140 96 C-134 116 -134 136 -138 156" w={3} />
    <Line d="M118 52 C142 82 154 124 152 176" w={4} />
    <Line d="M166 120 C168 148 164 176 156 196" w={3} />
  </Part>
);

const SideHair: React.FC = () => (
  <Part
    id="hair"
    d="M-146 130 C-182 104 -184 54 -148 28 C-114 -14 -54 -38 6 -28 C68 -36 126 -2 146 44 C178 84 182 150 168 200 C162 250 146 292 122 324 C106 330 92 322 84 308 C88 280 80 264 64 252 C66 220 58 194 40 186 C20 184 6 196 2 216 C0 234 -6 248 -14 254 C-24 230 -28 202 -32 178 C-42 146 -66 128 -92 126 C-108 140 -130 142 -146 130 Z"
    fill={HAIR} light={BAND} ink={12} shade={0.55}
  >
    <path d="M-150 66 C-120 14 -50 -14 14 -8 C-40 6 -96 38 -122 92 C-136 92 -148 82 -150 66 Z" fill={BAND} />
    <path d="M16 2 C80 2 124 36 142 88 C112 54 66 30 16 2 Z" fill={BAND} opacity={0.75} />
    <path d="M84 94 C134 122 150 176 144 222 C132 180 114 134 84 94 Z" fill={BAND} opacity={0.6} />
    {/* The part runs along this side: above it the hair sweeps up and over, below it the hair is combed back. */}
    <Line d="M-92 126 C-76 84 -20 52 60 60" w={6} />
    <Line d="M-120 124 C-128 76 -78 26 10 18" w={4} />
    <Line d="M-58 106 C0 84 80 96 134 160" w={4} />
    <Line d="M-38 138 C10 118 70 134 112 196" w={3} />
    <Line d="M78 216 C96 246 104 280 102 318" w={4} />
    <Line d="M120 210 C130 244 130 276 120 306" w={3} />
  </Part>
);

const BackHair: React.FC = () => (
  <Part
    id="hair"
    d="M-146 222 C-176 202 -184 150 -175 108 C-172 62 -144 24 -104 18 C-100 2 -86 -12 -66 -14 C-24 -42 48 -36 82 -4 C126 2 164 34 166 70 C188 92 196 132 181 168 C180 192 166 212 146 222 C142 268 124 312 94 338 C78 350 62 342 48 352 C30 362 12 350 0 356 C-14 364 -34 354 -48 350 C-64 344 -82 350 -94 338 C-124 312 -142 268 -146 222 Z"
    fill={HAIR} light={BAND} ink={12} shade={0.55}
  >
    <path d="M-86 26 C-20 -16 70 -2 116 46 C134 66 142 90 142 112 C120 72 80 42 30 32 C-6 24 -50 20 -86 26 Z" fill={BAND} />
    <path d="M-44 78 C20 52 76 76 106 122 C70 98 16 76 -44 78 Z" fill={BAND} opacity={0.7} />
    <Line d="M-104 18 C-96 44 -78 66 -44 78" w={6} />
    <Line d="M-44 78 C20 52 92 76 140 140" w={4} />
    <Line d="M-44 78 C-84 96 -118 130 -140 176" w={4} />
    <Line d="M-20 100 C-28 180 -30 270 -24 344" w={4} />
    <Line d="M34 108 C56 180 52 270 34 344" w={4} />
    <Line d="M-74 130 C-92 200 -90 280 -72 336" w={3} />
    <Line d="M88 138 C108 200 100 280 78 336" w={3} />
  </Part>
);

const head = (mustache: boolean): Character['Head'] => ({view, blink}) => (
  <>
    <Skull view={view} />
    <Eyes view={view} closed={blink} brow={9} />
    {mustache && view === 'front' ? (
      <g transform="translate(2 2)">
        <path
          d="M0 264 C10 255 28 256 40 263 C52 269 63 277 62 283 C59 289 47 286 39 283 C25 278 12 277 0 281 C-12 277 -25 278 -39 283 C-47 286 -59 289 -62 283 C-63 277 -52 269 -40 263 C-28 256 -10 255 0 264 Z"
          fill="#3d2f27" stroke={INK} strokeWidth={5} strokeLinejoin="round"
        />
        <Line d="M-36 270 C-26 265 -18 265 -9 269" w={3} color="#75604f" />
        <Line d="M36 270 C26 265 18 265 9 269" w={3} color="#75604f" />
      </g>
    ) : null}
    {mustache && view === 'side' ? (
      <path
        d="M-166 266 C-150 254 -130 257 -118 265 C-106 272 -98 279 -100 285 C-104 290 -114 287 -122 284 C-136 279 -150 279 -164 283 C-174 282 -174 272 -166 266 Z"
        fill="#3d2f27" stroke={INK} strokeWidth={5} strokeLinejoin="round"
      />
    ) : null}
    {view === 'front' ? <FrontHair /> : view === 'side' ? <><SideHair /><SideEar /></> : <BackHair />}
  </>
);

/** Coat, waistcoat, shirt and tie in any colors. */
export const suit = (c: SuitColors): Character['Body'] => ({view}) => (view === 'front' ? <FrontBody c={c} /> : view === 'side' ? <SideBody c={c} /> : <BackBody c={c} />);

export const Rizal: Character = {
  name: 'rizal',
  scale: 1,
  sleeve: {color: SUIT.coat, light: SUIT.light, w: [76, 72, 70], length: 236, cuff: SUIT.shirt},
  trousers: {color: '#39302c', light: '#5c4e46'},
  shoe: {color: '#241d1b', light: '#5a4c46'},
  Body: suit(SUIT),
  Head: head(true),
};

/** At twenty, in 1882, for the steamer scene. Leaving out the mustache is our choice, to show his age. */
export const YoungRizal: Character = {...Rizal, name: 'rizal20', Head: head(false)};
