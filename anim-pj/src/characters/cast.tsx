import type {Character} from './Figure';
import {Eyes, INK, Line, Mirror, Part, SideEar, Skull, type View} from './ink';
import {Paciano} from './Paciano';
import {YoungRizal} from './Rizal';
import {Shirt} from './shirt';

// The supporting cast, after the human director's cast sheet (2026-12-10): same puppet, same ink and airbrush
// as Kyle's four characters. Everyone is built from a few shared pieces, so the cast stays consistent:
// a head (hair, facial hair, hat) and a body (suit, cassock, uniform or shirt). No portrait detail is
// invented beyond the sheet: hair, facial hair, clothes and colors only.

type Head = Character['Head'];
const GREY = '#8d8883';
const GREY_LIGHT = '#bdb8b2';
const DARK = '#2a201b';
const DARK_LIGHT = '#5a4a3e';

// ---------- hair ----------

const HAIR = {
  /** Short, neat, combed to the side: Zamora, Ventura, Valenzuela, the pupils. */
  short: {
    front: 'M-152 214 C-172 150 -164 76 -114 34 C-62 -4 62 -4 114 34 C164 76 172 150 152 214 C146 182 138 158 120 140 C80 136 30 116 -2 92 C-34 116 -82 134 -120 140 C-138 158 -146 182 -152 214 Z',
    side: 'M-150 130 C-166 64 -106 4 -6 -2 C92 -6 160 56 168 140 C172 200 162 252 138 286 C118 300 96 296 86 280 C90 250 82 226 62 212 C46 196 36 176 32 152 C-20 140 -90 140 -150 130 Z',
    back: 'M-150 214 C-174 150 -150 54 -80 22 C-30 0 30 0 80 22 C150 54 174 150 150 214 C150 260 132 292 104 306 C40 318 -40 318 -104 306 C-132 292 -150 260 -150 214 Z',
  },
  /** Straight to the jaw with a side fringe: the teacher and the girl. */
  bob: {
    front: 'M-162 272 C-178 200 -180 118 -148 68 C-110 10 -50 -10 0 -10 C50 -10 112 10 150 68 C180 118 178 200 162 272 C156 292 136 292 128 276 C132 210 126 152 104 120 C70 128 20 112 -12 86 C-42 114 -82 126 -112 124 C-130 152 -134 210 -128 276 C-136 292 -156 292 -162 272 Z',
    side: 'M-152 132 C-170 66 -110 -2 -2 -10 C102 -12 168 60 174 150 C178 232 168 302 140 342 C118 358 84 352 72 332 C78 302 70 272 52 252 C40 222 22 192 -8 172 C-58 152 -110 148 -152 132 Z',
    back: 'M-162 232 C-178 140 -140 32 0 14 C140 32 178 140 162 232 C166 292 152 334 122 352 C60 364 -60 364 -122 352 C-152 334 -166 292 -162 232 Z',
  },
};

const Hair: React.FC<{view: View; kind: keyof typeof HAIR; color?: string; light?: string}> = ({view, kind, color = DARK, light = DARK_LIGHT}) => (
  <Part id="hair" d={HAIR[kind][view]} fill={color} light={light} ink={12} shade={0.5}>
    {view === 'front' ? (
      <>
        <path d="M-40 18 C30 4 100 26 136 80 C112 56 50 30 -40 18 Z" fill={light} />
        <Line d="M-4 4 C-8 34 -6 62 -2 92" w={5} />
        <Line d="M-2 40 C50 44 104 80 130 130" w={4} />
        <Line d="M-20 40 C-70 56 -108 94 -126 136" w={4} />
      </>
    ) : view === 'side' ? (
      <>
        <path d="M-100 34 C-20 -2 80 8 132 76 C74 40 -6 26 -100 34 Z" fill={light} />
        <Line d="M-136 106 C-60 58 60 60 132 146" w={4} />
        <Line d="M76 196 C94 226 100 256 98 282" w={4} />
      </>
    ) : (
      <>
        <path d="M-60 40 C20 20 100 44 136 112 C96 70 30 50 -60 40 Z" fill={light} />
        <Line d="M-12 60 C-26 140 -28 220 -24 300" w={4} />
        <Line d="M34 60 C52 140 50 220 40 300" w={4} />
      </>
    )}
  </Part>
);

/** Bald crown with grey hair left only over the ears and round the back, and a line or two on the forehead. */
const Fringe: React.FC<{view: View; color: string; light: string; lines?: boolean}> = ({view, color, light, lines = true}) => {
  if (view === 'side') {
    return (
      <>
        <Part id="fringe" d="M26 146 C66 122 130 128 156 170 C168 212 160 254 138 288 C118 302 92 298 80 282 C82 252 74 228 56 214 C40 198 28 174 26 146 Z" fill={color} light={light} ink={10} shade={0.4}>
          <Line d="M60 150 C100 152 134 180 146 220" w={3} />
        </Part>
        {lines ? <Line d="M-120 118 C-96 108 -70 106 -46 110" w={3} /> : null}
      </>
    );
  }
  if (view === 'back') {
    return (
      <Part id="fringe" d="M-152 196 C-110 176 110 176 152 196 C158 250 142 298 104 326 C40 344 -40 344 -104 326 C-142 298 -158 250 -152 196 Z" fill={color} light={light} ink={10} shade={0.4}>
        <Line d="M-120 220 C-60 206 60 206 120 220" w={3} />
      </Part>
    );
  }
  const tuft = 'M-154 236 C-168 200 -170 158 -156 124 C-146 108 -128 112 -124 132 C-124 170 -128 204 -136 238 Z';
  return (
    <>
      <Part id="tuft_R" d={tuft} fill={color} light={light} ink={10} shade={0.4} />
      <Mirror><Part id="tuft_L" d={tuft} fill={color} light={light} ink={10} shade={0.4} /></Mirror>
      {lines ? (
        <>
          <Line d="M-56 104 C-22 96 22 96 56 104" w={3} />
          <Line d="M-40 124 C-14 118 14 118 40 124" w={3} />
        </>
      ) : null}
    </>
  );
};

// ---------- facial hair ----------

type Stache = 'thin' | 'thick' | 'handlebar';
const STACHE: Record<Stache, string> = {
  thin: 'M0 264 C10 255 28 256 40 263 C52 269 63 277 62 283 C59 289 47 286 39 283 C25 278 12 277 0 281 C-12 277 -25 278 -39 283 C-47 286 -59 289 -62 283 C-63 277 -52 269 -40 263 C-28 256 -10 255 0 264 Z',
  thick: 'M0 256 C14 246 40 248 56 258 C68 266 72 280 64 287 C54 293 38 286 24 284 C14 283 6 284 0 288 C-6 284 -14 283 -24 284 C-38 286 -54 293 -64 287 C-72 280 -68 266 -56 258 C-40 248 -14 246 0 256 Z',
  handlebar: 'M0 260 C16 250 42 252 60 260 C72 265 82 262 88 250 C92 243 99 245 97 254 C93 274 74 285 56 283 C40 281 16 277 0 283 C-16 277 -40 281 -56 283 C-74 285 -93 274 -97 254 C-99 245 -92 243 -88 250 C-82 262 -72 265 -60 260 C-42 252 -16 250 0 260 Z',
};
const STACHE_SIDE: Record<Stache, string> = {
  thin: 'M-166 266 C-150 254 -130 257 -118 265 C-106 272 -98 279 -100 285 C-104 290 -114 287 -122 284 C-136 279 -150 279 -164 283 C-174 282 -174 272 -166 266 Z',
  thick: 'M-168 260 C-150 246 -124 250 -110 260 C-98 268 -92 280 -96 288 C-104 294 -118 289 -128 287 C-142 284 -156 286 -168 290 C-178 286 -178 268 -168 260 Z',
  handlebar: 'M-168 262 C-150 250 -124 254 -108 262 C-96 266 -88 260 -84 250 C-80 244 -74 247 -76 256 C-80 276 -98 288 -116 286 C-134 284 -152 284 -168 288 C-178 284 -178 270 -168 262 Z',
};
const BEARD = {
  goatee: {front: 'M-20 298 C-10 303 10 303 20 298 C22 320 13 346 0 358 C-13 346 -22 320 -20 298 Z', side: 'M-150 300 C-140 302 -128 300 -118 296 C-114 318 -122 344 -136 354 C-148 340 -154 320 -150 300 Z'},
  full: {front: 'M-44 290 C-22 300 22 300 44 290 C50 322 30 356 0 368 C-30 356 -50 322 -44 290 Z', side: 'M-156 296 C-136 302 -112 298 -96 290 C-90 322 -104 354 -130 366 C-150 352 -160 324 -156 296 Z'},
};

const Face: React.FC<{view: View; stache?: Stache; beard?: keyof typeof BEARD; color: string; light: string}> = ({view, stache, beard, color, light}) => {
  if (view === 'back') return null;
  const side = view === 'side';
  return (
    <>
      {beard ? <Part id="beard" d={BEARD[beard][side ? 'side' : 'front']} fill={color} light={light} ink={6} shade={0.3} /> : null}
      {stache ? (
        <g transform={side ? undefined : 'translate(2 2)'}>
          <path d={side ? STACHE_SIDE[stache] : STACHE[stache]} fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {side ? null : (
            <>
              <Line d="M-36 270 C-26 265 -18 265 -9 269" w={3} color={light} />
              <Line d="M36 270 C26 265 18 265 9 269" w={3} color={light} />
            </>
          )}
        </g>
      ) : null}
    </>
  );
};

// ---------- hats ----------

type Hat = 'bowler' | 'kepi' | 'salakot' | 'zucchetto';
const HAT_DROP: Record<Hat, number> = {bowler: 30, kepi: 42, salakot: 12, zucchetto: 0};
const HatPart: React.FC<{view: View; hat: Hat}> = ({view, hat}) => {
  const side = view === 'side';
  if (hat === 'bowler') {
    return (
      <>
        <Part id="crown" d={side ? 'M-150 70 C-150 -50 120 -60 128 70 Z' : 'M-128 72 C-128 -52 128 -52 128 72 Z'} fill="#24201f" light="#55504c" ink={11} shade={0.5}>
          <path d="M-128 44 H128 V70 H-128 Z" fill="#3a3533" />
        </Part>
        <Part id="brim" d={side ? 'M-196 78 C-196 56 172 56 172 78 C172 96 -196 96 -196 78 Z' : 'M-180 80 C-180 58 180 58 180 80 C180 98 -180 98 -180 80 Z'} fill="#24201f" light="#55504c" ink={10} shade={0.4} />
      </>
    );
  }
  if (hat === 'kepi') {
    return (
      <>
        <Part id="kepi" d={side ? 'M-132 -64 L112 -76 L122 72 L-138 72 Z' : 'M-112 -70 L112 -70 L124 72 L-124 72 Z'} fill="#2c3a5e" light="#56688f" ink={11} shade={0.4}>
          <path d="M-140 36 H140 V58 H-140 Z" fill="#a8322a" />
          <Line d="M-140 4 H140" w={3} color="#a8322a" />
        </Part>
        <Part id="visor" d={side ? 'M-138 64 L-40 64 C-60 86 -150 96 -200 88 C-190 76 -170 66 -138 64 Z' : 'M-124 64 H124 C110 96 -110 96 -124 64 Z'} fill="#1b1a1d" light="#4a474c" ink={8} shade={0.3} />
      </>
    );
  }
  if (hat === 'salakot') {
    return (
      <Part id="salakot" d="M0 -118 L-236 74 C-160 100 160 100 236 74 Z" fill="#c8a95e" light="#ead08a" ink={11} shade={0.35}>
        {[-150, -80, 0, 80, 150].map((x) => <Line key={x} d={`M0 -110 L${x} 88`} w={3} color="#8a6d34" />)}
        <Line d="M-176 34 C-60 56 60 56 176 34" w={3} color="#8a6d34" />
      </Part>
    );
  }
  return <Part id="zucchetto" d={side ? 'M-60 44 C-56 0 40 -12 92 30 C30 34 -20 38 -60 44 Z' : 'M-96 48 C-84 -6 84 -6 96 48 C40 38 -40 38 -96 48 Z'} fill="#f1ede4" light="#ffffff" ink={8} shade={0.3} />;
};

// ---------- heads ----------

type HeadSpec = {
  hair: 'rizal' | 'paciano' | 'bald' | keyof typeof HAIR;
  hairColor?: [string, string];
  stache?: Stache;
  beard?: keyof typeof BEARD;
  facial?: [string, string];
  hat?: Hat;
  kid?: boolean;
};

const head = ({hair, hairColor, stache, beard, facial = ['#3d2f27', '#75604f'], hat, kid}: HeadSpec): Head => ({view, blink}) => {
  const [c, l] = hairColor ?? (hair === 'bald' ? [GREY, GREY_LIGHT] : [DARK, DARK_LIGHT]);
  return (
    <>
      {hair === 'rizal' ? <YoungRizal.Head view={view} blink={blink} /> : hair === 'paciano' ? <Paciano.Head view={view} blink={blink} /> : (
        <>
          <Skull view={view} />
          <Eyes view={view} closed={blink} brow={kid ? 6 : 8} round={kid} />
          {hair === 'bald' ? <Fringe view={view} color={c} light={l} lines={!hat} /> : <Hair view={view} kind={hair} color={c} light={l} />}
          {view === 'side' && hair !== 'bob' ? <SideEar /> : null}
        </>
      )}
      <Face view={view} stache={stache} beard={beard} color={facial[0]} light={facial[1]} />
      {/* Hats sit down over the hair line, as on the cast sheet. */}
      {hat ? <g transform={`translate(0 ${HAT_DROP[hat]})`}><HatPart view={view} hat={hat} /></g> : null}
    </>
  );
};

// ---------- bodies ----------

type SuitColors = {coat: string; light: string; lapel: string; vest: string; shirt?: string; tie: string; tieLight: string; bow?: boolean};

/** Three-piece suit, after Rizal's coat: notched lapels, waistcoat, stand collar, a tie or a bow tie. */
const Suit: React.FC<{view: View; c: SuitColors}> = ({view, c}) => {
  const shirt = c.shirt ?? '#f1ebdc';
  if (view === 'side') {
    return (
      <>
        <Part id="coat" d="M-34 338 C-78 356 -98 398 -100 452 C-100 560 -106 664 -114 762 C-60 788 62 790 122 764 C112 660 106 560 104 460 C102 398 88 358 50 340 Z" fill={c.coat} light={c.light}>
          <Line d="M-70 566 C-74 630 -78 700 -80 776" />
          <Line d="M-58 664 L-12 670" w={5} />
        </Part>
        <Part id="shirt" d="M-70 340 L-20 340 C-40 392 -64 444 -92 478 C-96 430 -92 380 -70 340 Z" fill={shirt} shade={0.4} ink={6} />
        {c.bow ? <Part id="bow" d="M-96 376 L-74 366 L-70 392 Z" fill={c.tie} light={c.tieLight} ink={5} /> : <Part id="tie" d="M-90 396 L-68 400 C-74 430 -82 456 -97 478 C-102 448 -100 420 -90 396 Z" fill={c.tie} light={c.tieLight} ink={6} />}
        <Part id="collar" d="M-84 330 L44 330 L40 362 C4 384 -40 396 -78 398 C-84 378 -86 352 -84 330 Z" fill={shirt} shade={0.35} ink={7} />
        <Part id="lapel" d="M40 356 C10 380 -16 388 -32 390 L-16 410 L-34 420 C-44 486 -70 536 -100 572 C-98 536 -97 506 -93 478 C-72 446 -62 420 -54 396 C-20 390 14 376 40 356 Z" fill={c.lapel} light={c.light} ink={7} />
      </>
    );
  }
  if (view === 'back') {
    return (
      <>
        <Part id="coat" d="M0 336 L-70 344 C-112 350 -130 368 -134 400 C-140 500 -142 620 -154 764 C-100 788 -40 790 0 786 C40 790 100 788 154 764 C142 620 140 500 134 400 C130 368 112 350 70 344 Z" fill={c.coat} light={c.light}>
          <Line d="M0 392 C-3 480 3 560 0 640" />
          <Line d="M0 640 C-5 690 -5 740 -8 790" w={7} />
        </Part>
        <Part id="coat_collar" d="M-78 360 C-28 376 28 376 78 360 L86 390 C30 410 -30 410 -86 390 Z" fill={c.lapel} light={c.light} ink={7} />
      </>
    );
  }
  const lapel = 'M-60 342 L-91 392 L-74 407 L-101 421 C-84 486 -42 540 -2 572 C-32 504 -56 424 -60 342 Z';
  return (
    <>
      <path d="M-60 660 H60 V770 H-60 Z" fill={INK} />
      <Part id="coat" d="M0 338 L-70 344 C-112 350 -130 368 -134 400 C-140 500 -142 620 -154 764 C-110 786 -62 790 -24 780 C-14 740 -4 704 8 668 C16 704 28 744 38 780 C74 790 114 786 154 764 C142 620 140 500 134 400 C130 368 112 350 70 344 Z" fill={c.coat} light={c.light}>
        <Line d="M4 566 C6 600 8 632 8 668" w={5} />
        <Line d="M-118 660 L-62 668" w={5} />
        <Line d="M118 660 L70 668" w={5} />
        <Line d="M-6 594 C-34 600 -58 610 -74 624" />
        <Line d="M24 596 C50 600 72 608 88 620" />
      </Part>
      <Part id="waistcoat" d="M-62 338 L62 338 C58 420 34 504 4 566 C-28 504 -56 420 -62 338 Z" fill={c.vest} ink={7}>
        <circle cx={4} cy={524} r={5} fill={INK} />
        <circle cx={4} cy={546} r={4} fill={INK} />
      </Part>
      <Part id="shirt" d="M-48 338 L48 338 C42 400 24 460 3 500 C-20 460 -42 400 -48 338 Z" fill={shirt} shade={0.4} ink={6} />
      {c.bow ? (
        <>
          <Part id="bow_R" d="M2 398 L-40 380 L-40 418 Z" fill={c.tie} light={c.tieLight} ink={5} />
          <Part id="bow_L" d="M2 398 L44 380 L44 418 Z" fill={c.tie} light={c.tieLight} ink={5} />
          <circle cx={2} cy={398} r={9} fill={c.tie} stroke={INK} strokeWidth={5} />
        </>
      ) : (
        <>
          <Part id="tie" d="M-13 418 L15 418 L25 474 L4 506 L-19 474 Z" fill={c.tie} light={c.tieLight} ink={6} />
          <Part id="tie_knot" d="M-20 394 L22 394 L14 422 L-12 422 Z" fill={c.tie} light={c.tieLight} ink={6} />
        </>
      )}
      <Part id="collar_R" d="M-58 332 L2 332 L-2 384 L-22 408 C-38 406 -50 400 -58 392 Z" fill={shirt} shade={0.35} ink={6} />
      <Part id="collar_L" d="M58 332 L2 332 L4 384 L24 408 C40 406 52 400 58 392 Z" fill={shirt} shade={0.15} ink={6} />
      <Part id="lapel_R" d={lapel} fill={c.lapel} light={c.light} ink={7} />
      <Mirror><Part id="lapel_L" d={lapel} fill={c.lapel} light={c.light} ink={7} /></Mirror>
      <circle cx={12} cy={596} r={8} fill={c.light} stroke={INK} strokeWidth={5} />
      <circle cx={14} cy={632} r={8} fill={c.light} stroke={INK} strokeWidth={5} />
    </>
  );
};

/** Ankle-length cassock or habit with a band collar. Priests get a white tab and buttons; an archbishop a cross. */
const Robe: React.FC<{view: View; color: string; light: string; buttons?: boolean; tab?: boolean; cross?: boolean; cord?: boolean}> = ({view, color, light, buttons, tab, cross, cord}) => {
  if (view === 'side') {
    return (
      <>
        <Part id="robe" d="M-34 338 C-78 356 -98 398 -100 452 C-104 600 -112 760 -124 916 C-60 934 70 934 130 916 C118 760 108 600 104 460 C102 398 88 358 50 340 Z" fill={color} light={light}>
          <Line d="M-80 520 C-86 650 -94 780 -100 912" w={3} />
          <Line d="M40 600 C44 700 52 800 56 912" w={3} />
          {cord ? <Line d="M-100 612 C-30 620 40 620 104 612" w={7} color="#c8b48a" /> : null}
        </Part>
        <Part id="robe_collar" d="M-84 330 L44 330 L40 362 C4 380 -40 386 -80 384 Z" fill={color} light={light} ink={7} />
        {tab ? <Part id="tab" d="M-86 340 L-66 340 L-68 362 L-88 362 Z" fill="#f1ede4" ink={4} shade={0.1} /> : null}
      </>
    );
  }
  const front = view === 'front';
  return (
    <>
      <Part id="robe" d="M0 338 L-70 344 C-112 350 -130 368 -134 400 C-140 560 -150 760 -164 916 C-100 934 100 934 164 916 C150 760 140 560 134 400 C130 368 112 350 70 344 Z" fill={color} light={light}>
        {front && buttons ? <><Line d="M0 380 V920" w={4} />{Array.from({length: 12}, (_, i) => <circle key={i} cx={10} cy={404 + i * 42} r={5} fill={INK} />)}</> : null}
        {!front ? <Line d="M0 392 C-3 560 3 740 0 920" w={4} /> : null}
        <Line d="M-110 560 C-118 680 -126 800 -136 912" w={3} />
        <Line d="M110 560 C118 680 126 800 136 912" w={3} />
        {cord ? <><Line d="M-134 612 C-40 626 40 626 134 612" w={7} color="#c8b48a" /><Line d="M30 620 C34 680 28 740 36 790" w={5} color="#c8b48a" /></> : null}
      </Part>
      <Part id="robe_collar" d="M-60 330 H60 L58 372 C20 384 -20 384 -58 372 Z" fill={color} light={light} ink={7} />
      {front && tab ? <Part id="tab" d="M-12 340 H12 V366 H-12 Z" fill="#f1ede4" ink={4} shade={0.1} /> : null}
      {front && cross ? (
        <>
          <Line d="M-50 372 C-30 440 -10 470 0 480" w={4} color="#d9a92e" />
          <Line d="M50 372 C30 440 10 470 0 480" w={4} color="#d9a92e" />
          <Part id="cross" d="M-8 478 H8 V504 H26 V518 H8 V566 H-8 V518 H-26 V504 H-8 Z" fill="#d9a92e" light="#f3d27a" ink={5} shade={0.2} />
        </>
      ) : null}
    </>
  );
};

/** Military tunic with a stand collar: a general's has gold epaulettes, a red sash and medals; a guard's a belt. */
const Uniform: React.FC<{view: View; color: string; light: string; general?: boolean}> = ({view, color, light, general}) => {
  const GOLD = '#d9a92e';
  const GOLD_LIGHT = '#f3d27a';
  const band = general
    ? <path d="M-150 598 H150 V634 H-150 Z" fill="#b3352b" stroke={INK} strokeWidth={6} />
    : <><path d="M-150 600 H150 V628 H-150 Z" fill="#1d1a1a" /><rect x={-16} y={598} width={32} height={32} fill="#c9a653" stroke={INK} strokeWidth={5} /></>;
  if (view === 'side') {
    return (
      <>
        <Part id="tunic" d="M-34 338 C-78 356 -98 398 -100 452 C-100 540 -104 640 -110 720 C-50 742 60 742 118 722 C110 640 106 540 104 460 C102 398 88 358 50 340 Z" fill={color} light={light}>
          {band}
          {Array.from({length: 5}, (_, i) => <circle key={i} cx={-84} cy={420 + i * 44} r={6} fill={GOLD} stroke={INK} strokeWidth={3} />)}
        </Part>
        <Part id="collar" d="M-84 326 L44 326 L44 372 C4 386 -40 390 -82 388 Z" fill={color} light={light} ink={7}>
          <Line d="M-84 340 L44 340" w={4} color={general ? GOLD : '#a8322a'} />
        </Part>
        {general ? <Part id="epaulette" d="M-40 342 C-10 330 50 334 70 352 L60 380 C20 386 -20 384 -44 374 Z" fill={GOLD} light={GOLD_LIGHT} ink={6} shade={0.2} /> : null}
      </>
    );
  }
  const front = view === 'front';
  const epaulette = 'M-154 368 C-154 344 -110 336 -82 346 L-86 386 C-112 392 -144 390 -154 368 Z';
  return (
    <>
      <Part id="tunic" d="M0 338 L-70 344 C-112 350 -130 368 -134 400 C-140 500 -142 620 -150 722 C-100 744 100 744 150 722 C142 620 140 500 134 400 C130 368 112 350 70 344 Z" fill={color} light={light}>
        {band}
        {front ? (general
          ? [-38, 38].map((x) => Array.from({length: 6}, (_, i) => <circle key={`${x}-${i}`} cx={x} cy={404 + i * 40} r={7} fill={GOLD} stroke={INK} strokeWidth={3} />))
          : <><Line d="M0 380 V720" w={4} />{Array.from({length: 5}, (_, i) => <circle key={i} cx={12} cy={410 + i * 44} r={7} fill={GOLD} stroke={INK} strokeWidth={3} />)}</>) : <Line d="M0 392 V720" w={4} />}
        {front && general ? (
          <>
            <circle cx={-80} cy={470} r={10} fill="#b3352b" stroke={INK} strokeWidth={4} />
            <circle cx={-104} cy={480} r={9} fill={GOLD} stroke={INK} strokeWidth={4} />
            <path d="M-84 528 L-78 544 L-62 544 L-74 554 L-70 570 L-84 560 L-98 570 L-94 554 L-106 544 L-90 544 Z" fill={GOLD_LIGHT} stroke={INK} strokeWidth={3} />
          </>
        ) : null}
      </Part>
      <Part id="collar" d="M-60 328 H60 L58 380 C20 392 -20 392 -58 380 Z" fill={color} light={light} ink={7}>
        <Line d="M-60 344 H60" w={4} color={general ? GOLD : '#a8322a'} />
      </Part>
      {general ? (
        <>
          <Part id="ep_R" d={epaulette} fill={GOLD} light={GOLD_LIGHT} ink={6} shade={0.2}>
            {[-146, -134, -122, -110, -98].map((x) => <Line key={x} d={`M${x} 374 V394`} w={3} />)}
          </Part>
          <Mirror><Part id="ep_L" d={epaulette} fill={GOLD} light={GOLD_LIGHT} ink={6} shade={0.2} /></Mirror>
        </>
      ) : null}
    </>
  );
};

// ---------- the cast ----------

const ADULT_SLEEVE = {w: [76, 72, 70] as [number, number, number], length: 236};
const SHOE = {color: '#241d1b', light: '#5a4c46'};

const suited = (name: string, h: HeadSpec, c: SuitColors, trousers: [string, string], scale = 1): Character => ({
  name, scale,
  sleeve: {color: c.coat, light: c.light, ...ADULT_SLEEVE, cuff: c.shirt ?? '#f1ebdc'},
  trousers: {color: trousers[0], light: trousers[1]},
  shoe: SHOE,
  Body: ({view}) => <Suit view={view} c={c} />,
  Head: head(h),
});

const robed = (name: string, h: HeadSpec, color: string, light: string, extra: {buttons?: boolean; tab?: boolean; cross?: boolean; cord?: boolean}, scale = 1): Character => ({
  name, scale,
  sleeve: {color, light, ...ADULT_SLEEVE},
  trousers: {color, light},
  shoe: SHOE,
  Body: ({view}) => <Robe view={view} color={color} light={light} {...extra} />,
  Head: head(h),
});

const uniformed = (name: string, h: HeadSpec, color: string, light: string, trousers: [string, string], general: boolean, scale = 1): Character => ({
  name, scale,
  sleeve: {color, light, ...ADULT_SLEEVE, cuff: general ? '#d9a92e' : undefined},
  trousers: {color: trousers[0], light: trousers[1]},
  shoe: SHOE,
  Body: ({view}) => <Uniform view={view} color={color} light={light} general={general} />,
  Head: head(h),
});

const shirted = (name: string, h: HeadSpec, shirt: [string, string, string], trousers: [string, string], scale = 1, kid = false): Character => ({
  name, scale,
  ...(kid ? {headScale: 1.14} : {}),
  sleeve: {color: shirt[0], light: shirt[1], w: kid ? [70, 66, 60] : [74, 70, 64], length: kid ? 226 : 236},
  trousers: {color: trousers[0], light: trousers[1]},
  shoe: {color: '#3a2a20', light: '#6a5240'},
  Body: ({view}) => <Shirt view={view} color={shirt[0]} light={shirt[1]} band={shirt[2]} />,
  Head: head({...h, kid}),
});

const BLACK: [string, string] = ['#1f1d22', '#46434c'];
const NAVY: [string, string] = ['#2b3350', '#4f5b80'];

export const Gomez = robed('gomez', {hair: 'bald'}, '#1f1d22', '#46434c', {buttons: true, tab: true}, 0.97);
export const Burgos = robed('burgos', {hair: 'paciano'}, '#1f1d22', '#46434c', {buttons: true, tab: true});
export const Zamora = robed('zamora', {hair: 'short'}, '#1f1d22', '#46434c', {buttons: true, tab: true}, 0.98);
export const DelPilar = suited('delpilar', {hair: 'rizal', stache: 'handlebar'}, {coat: '#2c3345', light: '#56607a', lapel: '#343c52', vest: '#3a4258', tie: '#8c2a2a', tieLight: '#b8504a'}, NAVY);
export const LopezJaena = suited('lopezjaena', {hair: 'paciano', stache: 'thin', beard: 'goatee'}, {coat: '#5a4534', light: '#8a7058', lapel: '#624c3a', vest: '#6a5440', tie: '#2f5a4a', tieLight: '#4f8270'}, ['#4a3a2e', '#6e5a4a'], 1.01);
export const Ventura = suited('ventura', {hair: 'short', stache: 'thin'}, {coat: '#5f646b', light: '#8d939b', lapel: '#676c74', vest: '#555a61', tie: '#1d1b1f', tieLight: '#4a464c', bow: true}, ['#4c5057', '#70757c']);
export const StudentBowler = suited('student_bowler', {hair: 'short', hat: 'bowler'}, {coat: '#6a6f76', light: '#959aa2', lapel: '#71767e', vest: '#5d6269', tie: '#1d1b1f', tieLight: '#4a464c', bow: true}, ['#50545b', '#74787f']);
export const StudentMustache = suited('student_mustache', {hair: 'rizal', stache: 'thick'}, {coat: '#5e4632', light: '#8c6e54', lapel: '#664d38', vest: '#6c5440', tie: '#2f5a4a', tieLight: '#4f8270'}, ['#4a382a', '#6e5848'], 1.02);
export const StudentC = suited('student_c', {hair: 'paciano', stache: 'thin'}, {coat: '#2f3a4f', light: '#55617a', lapel: '#36415a', vest: '#3b465c', tie: '#7a2a2a', tieLight: '#a3463f'}, ['#2b3346', '#4b556d']);
export const StudentD = suited('student_d', {hair: 'short'}, {coat: '#4a4f3a', light: '#737a5c', lapel: '#525840', vest: '#575d44', tie: '#1d1b1f', tieLight: '#4a464c', bow: true}, ['#3f4332', '#636851'], 0.98);
export const Terrero = uniformed('terrero', {hair: 'rizal', stache: 'thick', beard: 'goatee'}, '#263252', '#46557c', NAVY, true, 1.02);
export const Payo = robed('payo', {hair: 'bald', hat: 'zucchetto'}, '#262b46', '#4a5078', {cross: true}, 0.98);
export const Despujol = uniformed('despujol', {hair: 'bald', stache: 'thick', beard: 'full', facial: [GREY, GREY_LIGHT]}, '#263252', '#46557c', NAVY, true);
export const CivilGuard = uniformed('civilguard', {hair: 'short', stache: 'thick', hat: 'kepi'}, '#34466e', '#5a6d96', ['#e8e2d0', '#fbf7ec'], false);
export const Judge = suited('judge', {hair: 'bald', stache: 'thick', facial: [GREY, GREY_LIGHT]}, {coat: '#2b2d36', light: '#535664', lapel: '#32343e', vest: '#2f313a', tie: '#8c2a2a', tieLight: '#b8504a'}, BLACK);
export const Friar = robed('friar', {hair: 'bald', hairColor: ['#5a3f2c', '#8a6a50']}, '#6b4a30', '#957052', {cord: true});
export const Bonifacio = suited('bonifacio', {hair: 'paciano'}, {coat: '#262a36', light: '#4c5266', lapel: '#2d3240', vest: '#2a2e3a', tie: '#141316', tieLight: '#3c3a40', bow: true}, ['#24262e', '#484b56']);
export const Valenzuela = suited('valenzuela', {hair: 'short'}, {coat: '#e6dfcc', light: '#fbf6e8', lapel: '#ddd5c0', vest: '#ebe4d2', tie: '#141316', tieLight: '#3c3a40', bow: true}, ['#ddd5c0', '#f4eee0']);
export const KatipuneroHat = shirted('katipunero_hat', {hair: 'short', hat: 'salakot'}, ['#e9e0ca', '#fbf6e8', '#b8ab8c'], ['#8e3a2e', '#b65a4a']);
export const Katipunero = shirted('katipunero', {hair: 'paciano', stache: 'thin'}, ['#b7c2b0', '#dde6d6', '#8a9784'], ['#4f4a3a', '#736c58']);
export const Farmer = shirted('farmer', {hair: 'short', hat: 'salakot'}, ['#aebfc9', '#d6e2e9', '#7f939e'], ['#5a4a38', '#7e6a54']);
export const Official = shirted('official', {hair: 'paciano'}, ['#ede6d4', '#fcf8ee', '#c9bea4'], ['#2b2b30', '#505058']);
export const Teacher = shirted('teacher', {hair: 'bob'}, ['#9cb4cf', '#c7d6e6', '#6e88a6'], ['#2c3550', '#4e5a7a'], 0.94);
export const PupilBoy = shirted('pupil_boy', {hair: 'short'}, ['#f1ede4', '#ffffff', '#c9c2b4'], ['#2c3550', '#4e5a7a'], 0.72, true);
export const PupilGirl = shirted('pupil_girl', {hair: 'bob'}, ['#f1ede4', '#ffffff', '#c9c2b4'], ['#2c3550', '#4e5a7a'], 0.7, true);

/** In the order of the cast sheet, with its labels. */
export const CAST: [string, Character][] = [
  ['Gomez', Gomez], ['Burgos', Burgos], ['Zamora', Zamora], ['M. H. del Pilar', DelPilar], ['G. López Jaena', LopezJaena], ['V. Ventura', Ventura],
  ['Student in Madrid', StudentBowler], ['Student in Madrid', StudentMustache], ['Gov. Terrero', Terrero], ['Archbishop Payo', Payo], ['Gov. Despujol', Despujol],
  ['Civil Guard', CivilGuard], ['Judge', Judge], ['Friar', Friar], ['A. Bonifacio', Bonifacio], ['P. Valenzuela', Valenzuela],
  ['Katipunero', KatipuneroHat], ['Katipunero', Katipunero], ['Farmer', Farmer], ['Official today', Official], ['Teacher today', Teacher],
  ['Pupil today', PupilBoy], ['Pupil today', PupilGirl],
];
