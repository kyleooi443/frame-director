import type {Character} from './Figure';
import {Eyes, INK, Line, Mirror, Part, SideEar, Skull, type View} from './ink';
import {suit, type SuitColors} from './Rizal';
import {Shirt} from './shirt';

// The supporting cast. Everyone is built from the same few hairstyles, beards, hats and clothes.
// Likenesses follow the public-domain portraits logged in licenses.csv. People without a portrait are types, not real persons.

type HairCut = 'part' | 'crop' | 'bald' | 'long';
type Hat = 'cap' | 'bowler' | 'straw' | 'skullcap';
type Face = {mustache?: 'thin' | 'full' | 'curled'; goatee?: boolean; brow?: number; old?: boolean; round?: boolean};

const HAIR: Record<HairCut, Record<View, string>> = {
  part: {
    front: 'M-150 226 C-170 204 -182 164 -176 122 C-172 74 -142 34 -98 22 C-88 8 -74 2 -60 4 C-8 -22 78 -14 122 22 C162 44 184 96 178 144 C180 180 168 208 150 226 C148 196 144 172 136 152 C112 152 62 138 18 116 C-18 100 -46 82 -62 62 C-76 98 -108 124 -130 146 C-142 170 -148 200 -150 226 Z',
    side: 'M-160 138 C-176 92 -142 34 -88 12 C-30 -16 70 -14 120 28 C168 70 180 140 168 200 C162 250 146 290 122 320 C106 326 92 318 84 304 C88 278 80 262 64 250 C66 220 58 194 40 186 C20 184 6 196 2 216 C0 232 -6 244 -14 250 C-22 228 -26 202 -30 180 C-42 152 -92 146 -160 138 Z',
    back: 'M-146 222 C-176 202 -184 150 -175 112 C-164 50 -96 4 0 2 C96 4 164 50 175 112 C184 150 176 202 146 222 C140 262 124 296 100 318 C60 330 -60 330 -100 318 C-124 296 -140 262 -146 222 Z',
  },
  crop: {
    front: 'M-148 208 C-172 188 -180 150 -171 114 C-162 60 -120 14 -54 0 C-20 -14 40 -14 74 4 C126 20 162 62 171 114 C180 150 172 188 148 208 C146 180 140 156 128 134 C100 120 66 130 36 112 C4 122 -34 108 -62 120 C-88 116 -108 124 -128 136 C-142 160 -146 184 -148 208 Z',
    side: 'M-148 130 C-166 84 -132 30 -76 10 C-20 -14 72 -10 118 30 C162 72 176 138 164 190 C158 226 146 256 126 282 C108 286 94 280 86 268 C86 252 78 244 64 238 C66 214 58 194 40 186 C20 184 6 196 2 212 C-2 222 -8 228 -16 230 C-24 208 -28 188 -34 170 C-60 142 -104 134 -148 130 Z',
    back: 'M-146 214 C-176 196 -184 150 -175 112 C-164 50 -96 0 0 -4 C96 0 164 50 175 112 C184 150 176 196 146 214 C138 250 120 276 94 290 C40 300 -40 300 -94 290 C-120 276 -138 250 -146 214 Z',
  },
  // Hair only at the sides and back. The front path holds one side; it is mirrored.
  bald: {
    front: 'M-144 222 C-180 206 -192 148 -166 98 C-154 82 -138 92 -140 112 C-136 142 -140 184 -144 222 Z',
    side: 'M16 116 C60 84 140 96 164 158 C174 220 154 270 126 300 C106 304 92 294 84 278 C86 260 78 246 64 240 C66 214 58 194 40 186 C30 170 18 142 16 116 Z',
    back: 'M-150 204 C-178 176 -176 130 -152 106 C-90 160 90 160 152 106 C176 130 178 176 150 204 C142 264 120 302 96 320 C40 330 -40 330 -96 320 C-120 302 -142 264 -150 204 Z',
  },
  long: {
    front: 'M-152 216 C-174 182 -180 132 -166 94 C-146 38 -82 4 0 2 C82 4 146 38 166 94 C180 132 174 182 152 216 C150 172 126 124 70 98 C38 82 14 68 0 46 C-14 68 -38 82 -70 98 C-126 124 -150 172 -152 216 Z',
    side: 'M-146 122 C-132 56 -68 8 10 2 C92 0 152 44 168 112 C184 190 180 290 160 352 C130 366 96 356 78 330 C82 270 64 190 38 184 C-12 180 -86 164 -146 122 Z',
    back: 'M-150 218 C-178 190 -182 140 -168 96 C-146 38 -82 4 0 2 C82 4 146 38 168 96 C182 140 178 190 160 230 C164 300 150 346 130 366 C40 380 -40 380 -130 366 C-150 346 -164 300 -160 230 Z',
  },
};

const HairPart: React.FC<{cut: HairCut; view: View; color: string; band: string}> = ({cut, view, color, band}) => {
  const tuft = <Part id="hair" d={HAIR[cut][view]} fill={color} light={band} ink={11} shade={0.5} />;
  if (cut === 'bald') {
    return view === 'front' ? <>{tuft}<Mirror><Part id="hair2" d={HAIR.bald.front} fill={color} light={band} ink={11} shade={0.5} /></Mirror><Line d="M-54 50 C-20 38 24 38 58 50" w={4} color={color} /></> : tuft;
  }
  return (
    <Part id="hair" d={HAIR[cut][view]} fill={color} light={band} ink={12} shade={0.5}>
      {view === 'front' ? (
        <><path d="M-40 22 C20 6 92 22 132 72 C146 90 152 110 152 126 C126 86 60 46 -40 22 Z" fill={band} /><Line d="M-56 34 C20 38 96 74 134 134" w={4} /><Line d="M-76 34 C-112 62 -138 96 -146 140" w={4} /></>
      ) : view === 'side' ? (
        <><path d="M-98 40 C-20 0 78 10 130 80 C70 42 -10 30 -98 40 Z" fill={band} /><Line d="M-130 108 C-60 60 60 60 136 150" w={4} /><Line d="M-90 128 C-20 98 70 112 116 190" w={4} /></>
      ) : (
        <><path d="M-40 26 C40 8 120 40 148 122 C108 66 40 38 -40 26 Z" fill={band} /><Line d="M30 70 C-30 60 -100 100 -134 170" w={4} /><Line d="M0 100 C-20 170 -20 230 -16 280" w={4} /><Line d="M46 96 C66 160 62 230 52 280" w={4} /></>
      )}
    </Part>
  );
};

const MUSTACHE = {
  thin: ['M0 268 C14 260 40 264 58 280 C40 280 16 276 0 280 C-16 276 -40 280 -58 280 C-40 264 -14 260 0 268 Z', 'M-166 270 C-150 262 -124 264 -106 280 C-126 282 -150 280 -166 282 Z'],
  full: ['M0 262 C20 250 56 260 70 292 C48 290 20 286 0 286 C-20 286 -48 290 -70 292 C-56 260 -20 250 0 262 Z', 'M-170 266 C-150 252 -118 258 -98 292 C-122 290 -150 286 -170 286 Z'],
  curled: ['M0 264 C18 252 48 266 66 268 C82 268 90 256 90 242 C100 262 88 290 64 290 C40 290 18 284 0 284 C-18 284 -40 290 -64 290 C-88 290 -100 262 -90 242 C-90 256 -82 268 -66 268 C-48 266 -18 252 0 264 Z', 'M-170 268 C-154 254 -128 266 -110 266 C-94 266 -88 254 -90 242 C-78 262 -88 290 -112 290 C-134 290 -156 284 -170 286 Z'],
} as const;

const HatPart: React.FC<{hat: Hat; view: View; color: string; light: string}> = ({hat, view, color, light}) => {
  const x = view === 'side' ? -8 : 0;
  return (
    <g transform={`translate(${x} 0)`}>
      {hat === 'straw' ? (
        <Part id="hat" d="M-236 104 C-130 20 -50 -70 0 -84 C50 -70 130 20 236 104 C120 138 -120 138 -236 104 Z" fill="#c9a865" light="#ecd6a0" ink={11}>
          {[-150, -80, -10, 60, 130].map((p) => <Line key={p} d={`M${p * 0.1} -74 L${p} 120`} w={3} />)}<Line d="M-150 46 C-60 70 60 70 150 46" w={4} />
        </Part>
      ) : hat === 'skullcap' ? (
        <Part id="hat" d="M-142 112 C-136 34 -74 6 0 6 C74 6 136 34 142 112 C84 82 -84 82 -142 112 Z" fill={color} light={light} ink={10} />
      ) : hat === 'bowler' ? (
        <>
          <Part id="hat" d="M-142 84 C-150 -70 150 -70 142 84 Z" fill={color} light={light} ink={11}><Line d="M-142 62 C-60 80 60 80 142 62" w={20} color={INK} /></Part>
          <Part id="brim" d="M-206 74 C-150 96 150 96 206 74 C212 104 120 120 0 120 C-120 120 -212 104 -206 74 Z" fill={color} light={light} ink={10} />
        </>
      ) : (
        <>
          <Part id="hat" d="M-158 100 L-146 -22 C-80 -50 80 -50 146 -22 L158 100 C80 76 -80 76 -158 100 Z" fill={color} light={light} ink={11}><Line d="M-156 64 C-60 42 60 42 156 64" w={12} color="#a12a22" /></Part>
          {view === 'back' ? null : <Part id="visor" d={view === 'side' ? 'M-162 92 C-210 100 -222 124 -214 134 C-170 126 -120 112 -80 104 Z' : 'M-130 92 C-60 74 60 74 130 92 C110 132 -110 132 -130 92 Z'} fill="#1c1513" light="#5a4a42" ink={9} />}
        </>
      )}
    </g>
  );
};

const face = (cut: HairCut, f: Face, color = '#1f1815', band = '#54443b', hat?: [Hat, string, string]): Character['Head'] => ({view, blink}) => (
  <>
    <Skull view={view} />
    <Eyes view={view} closed={blink} brow={f.brow ?? 8} round={f.round} />
    {f.old && view === 'front' ? <><Line d="M-64 254 C-54 260 -42 260 -34 256" w={3} /><Line d="M38 256 C48 260 60 260 68 254" w={3} /><Line d="M-40 132 C-14 126 16 126 42 132" w={3} /></> : null}
    {f.old && view === 'side' ? <Line d="M-122 254 C-114 259 -106 259 -98 255" w={3} /> : null}
    {f.goatee && view === 'front' ? <Part id="goatee" d="M-26 312 C-12 306 12 306 26 312 C26 350 10 376 0 384 C-10 376 -26 350 -26 312 Z" fill={color} light={band} ink={6} /> : null}
    {f.goatee && view === 'side' ? <Part id="goatee" d="M-146 314 C-130 310 -112 318 -104 332 C-112 362 -134 380 -152 384 C-160 360 -156 330 -146 314 Z" fill={color} light={band} ink={6} /> : null}
    {f.mustache && view !== 'back' ? <Part id="mustache" d={MUSTACHE[f.mustache][view === 'side' ? 1 : 0]} fill={color} light={band} ink={5} shade={0.2} /> : null}
    <HairPart cut={cut} view={view} color={color} band={band} />
    {view === 'side' ? <SideEar /> : null}
    {hat ? <HatPart hat={hat[0]} view={view} color={hat[1]} light={hat[2]} /> : null}
  </>
);

const ROBE = {
  front: 'M0 338 L-70 344 C-112 350 -130 368 -134 400 C-138 540 -150 760 -164 928 C-70 952 70 952 164 928 C150 760 138 540 134 400 C130 368 112 350 70 344 Z',
  side: 'M-34 338 C-78 356 -98 398 -100 452 C-104 600 -118 790 -130 928 C-60 952 70 952 146 928 C132 790 110 600 104 460 C102 398 88 358 50 340 Z',
};

/** A priest's long black robe. A bishop adds a lace collar and a cross. */
const robe = (color: string, light: string, bishop = false): Character['Body'] => ({view}) => (
  <>
    <Part id="shoes" d={view === 'side' ? 'M-112 922 C-150 926 -156 958 -138 960 L-30 960 V922 Z' : 'M-84 920 C-96 944 -92 960 -70 960 L-14 960 L0 936 L14 960 L70 960 C92 960 96 944 84 920 Z'} fill="#1b1513" light="#51453f" />
    <Part id="robe" d={view === 'side' ? ROBE.side : ROBE.front} fill={color} light={light}>
      {view === 'front' ? <><Line d="M2 372 C4 560 2 760 4 944" w={4} />{Array.from({length: 11}, (_, i) => <circle key={i} cx={3} cy={410 + i * 46} r={5} fill={INK} stroke={light} strokeWidth={2} />)}</> : null}
      {view === 'back' ? <Line d="M0 380 C-4 560 3 760 -2 944" w={4} /> : null}
      <Line d="M-70 620 C-84 730 -92 830 -96 934" /><Line d="M72 620 C86 730 94 830 98 934" /><Line d="M-112 604 C-50 620 50 620 112 604" w={6} />
    </Part>
    <Part id="collar" d={view === 'side' ? 'M-74 332 L46 332 L44 358 C4 376 -38 382 -74 372 Z' : 'M-58 332 H58 L58 360 C24 378 -24 378 -58 360 Z'} fill="#f4eee0" shade={0.25} ink={7} />
    {bishop ? (
      <>
        <Part id="lace" d={view === 'side' ? 'M-86 348 C-30 380 30 372 74 346 C96 376 100 400 96 420 C40 440 -50 446 -100 428 C-102 400 -98 372 -86 348 Z' : 'M-76 346 C-30 376 30 376 76 346 C112 360 128 384 130 414 C90 446 40 440 0 462 C-40 440 -90 446 -130 414 C-128 384 -112 360 -76 346 Z'} fill="#f7f2e6" light="#ffffff" shade={0.25} ink={8}>
          <Line d="M-112 410 C-70 428 -30 426 0 444 C30 426 70 428 112 410" w={3} />
        </Part>
        {view === 'front' ? <><Line d="M-60 372 C-40 470 -14 520 0 536 C14 520 40 470 60 372" w={5} color="#c9a653" /><Part id="cross" d="M-9 530 H9 V554 H32 V572 H9 V618 H-9 V572 H-32 V554 H-9 Z" fill="#d9b457" light="#f5e2a2" ink={6} /></> : null}
      </>
    ) : null}
  </>
);

/** An officer's or guard's coat: stand-up collar, buttons, and for a general gold shoulders, medals and a sash. */
const uniform = (color: string, light: string, general: boolean): Character['Body'] => ({view}) => (
  <>
    {view === 'front' ? <path d="M-60 660 H60 V770 H-60 Z" fill={INK} /> : null}
    <Part
      id="coat"
      d={view === 'side'
        ? 'M-34 338 C-78 356 -98 398 -100 452 C-100 560 -104 650 -110 730 C-60 752 62 754 118 732 C110 650 106 560 104 460 C102 398 88 358 50 340 Z'
        : 'M0 338 L-70 344 C-112 350 -130 368 -134 400 C-140 500 -140 610 -150 730 C-100 752 100 752 150 730 C140 610 140 500 134 400 C130 368 112 350 70 344 Z'}
      fill={color} light={light}
    >
      {view === 'front' ? (
        <>
          <Line d="M0 380 V745" w={4} />
          {Array.from({length: 6}, (_, i) => [-34, 34].map((x) => <circle key={`${x}${i}`} cx={x} cy={424 + i * 48} r={9} fill="#d9b457" stroke={INK} strokeWidth={4} />))}
        </>
      ) : null}
      {view === 'back' ? <Line d="M0 380 C-3 500 3 620 0 745" /> : null}
    </Part>
    <Part id="belt" d={view === 'side' ? 'M-103 590 C-50 606 60 606 107 590 L109 626 C60 642 -50 642 -105 626 Z' : 'M-140 590 C-60 608 60 608 140 590 L142 626 C60 644 -60 644 -142 626 Z'} fill={general ? '#a12a22' : '#2a1d17'} light={general ? '#d3655b' : '#6b5346'} ink={7} />
    <Part id="collar" d={view === 'side' ? 'M-76 328 L48 328 L46 368 C4 388 -38 394 -78 384 Z' : 'M-60 328 H60 L62 370 C24 390 -24 390 -62 370 Z'} fill={general ? color : '#a12a22'} light={general ? '#d9b457' : '#d3655b'} ink={7}>{general ? <Line d={view === 'side' ? 'M-74 372 C-30 380 10 374 46 356' : 'M-56 360 C-20 376 20 376 56 360'} w={7} color="#d9b457" /> : null}</Part>
    {general && view === 'front' ? (
      <>
        {[62, 90, 116].map((x, i) => <g key={x}><path d={`M${x - 9} 446 h18 v24 h-18 Z`} fill={['#a12a22', '#e0c060', '#3f6f8f'][i]} stroke={INK} strokeWidth={4} /><circle cx={x} cy={484} r={12} fill="#d9b457" stroke={INK} strokeWidth={4} /></g>)}
        <path d="M88 512 l8 19 l20 2 l-15 14 l4 20 l-17 -10 l-17 10 l4 -20 l-15 -14 l20 -2 Z" fill="#e8dcc0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </>
    ) : null}
  </>
);

/** Gold shoulder pieces, drawn over the arms. */
const Epaulettes: React.FC<{view: View}> = ({view}) => {
  const d = 'M-166 376 C-156 350 -104 344 -84 356 C-84 376 -90 384 -100 388 L-104 420 L-118 396 L-128 424 L-140 398 L-152 420 L-158 394 C-164 390 -168 384 -166 376 Z';
  return view === 'side' ? <g transform="translate(138 4)"><Part id="ep" d={d} fill="#d9b457" light="#f5e2a2" ink={6} /></g> : <><Part id="ep1" d={d} fill="#d9b457" light="#f5e2a2" ink={6} /><Mirror><Part id="ep2" d={d} fill="#d9b457" light="#f5e2a2" ink={6} /></Mirror></>;
};

const DARK: SuitColors = {coat: '#2f2c33', light: '#676270', lapel: '#3a3740', waistcoat: '#45404a', shirt: '#f1ebdc', tie: '#6e2a2a', tieLight: '#a85a52'};
const BROWN: SuitColors = {coat: '#5d4634', light: '#9a7a5c', lapel: '#6a513d', waistcoat: '#7a6248', shirt: '#f1ebdc', tie: '#2f4a44', tieLight: '#5d8077'};
const GRAY: SuitColors = {coat: '#5a5c60', light: '#94969a', lapel: '#676a6e', waistcoat: '#44464a', shirt: '#f1ebdc', tie: '#2b2b30', tieLight: '#5c5c66', bow: true};
const WHITE: SuitColors = {coat: '#ece4d2', light: '#fffdf4', lapel: '#f3ecdc', waistcoat: '#e2d8c2', shirt: '#fbf8ef', tie: '#3a2a22', tieLight: '#6b5346', bow: true};

const inSuit = (c: SuitColors, trousers = c.coat): Omit<Character, 'name' | 'scale' | 'Head'> => ({
  sleeve: {color: c.coat, light: c.light, w: [76, 72, 70], length: 236, cuff: c.shirt}, trousers: {color: trousers, light: c.light}, shoe: {color: '#1f1917', light: '#57493f'}, Body: suit(c),
});
const inRobe = (color: string, light: string, bishop = false): Omit<Character, 'name' | 'scale' | 'Head'> => ({
  sleeve: {color, light, w: [78, 80, 84], length: 230, cuff: bishop ? '#f7f2e6' : undefined}, shoe: {color: '#1b1513', light: '#51453f'}, Body: robe(color, light, bishop),
});
const inUniform = (color: string, light: string, general: boolean): Omit<Character, 'name' | 'scale' | 'Head'> => ({
  sleeve: {color, light, w: [78, 72, 68], length: 236, cuff: general ? '#d9b457' : '#a12a22'}, trousers: {color: general ? '#3a3f55' : '#e2d9c4', light: general ? '#6f7590' : '#fbf6e8'},
  shoe: {color: '#1b1513', light: '#51453f'}, Body: uniform(color, light, general), Over: general ? Epaulettes : undefined,
});
const inShirt = (color: string, light: string, band: string, trousers: string, bareFoot = true): Omit<Character, 'name' | 'scale' | 'Head'> => ({
  sleeve: {color, light, w: [74, 70, 64], length: 236, cuff: band}, trousers: {color: trousers, light: '#a08d74'}, shoe: {color: '#5b3f2a', light: '#8a6748', bareFoot},
  Body: ({view}) => <Shirt view={view} color={color} light={light} band={band} />,
});

const GRAY_HAIR = ['#8d8880', '#c9c5bb'] as const;

// The three priests executed in 1872.
export const Gomez: Character = {name: 'gomez', scale: 0.97, ...inRobe('#26211f', '#5f5650'), Head: face('bald', {old: true}, ...GRAY_HAIR)};
export const Burgos: Character = {name: 'burgos', scale: 1, ...inRobe('#2b2523', '#675c55'), Head: face('crop', {brow: 10})};
export const Zamora: Character = {name: 'zamora', scale: 0.98, ...inRobe('#231f20', '#5a5254'), Head: face('part', {brow: 8})};

// The reformers in Spain.
export const DelPilar: Character = {name: 'delpilar', scale: 1.01, ...inSuit(DARK), Head: face('crop', {mustache: 'curled', brow: 10})};
export const LopezJaena: Character = {name: 'lopezjaena', scale: 0.98, ...inSuit(BROWN), Head: face('part', {mustache: 'thin', goatee: true, brow: 10})};
export const Ventura: Character = {name: 'ventura', scale: 1, ...inSuit(GRAY), Head: face('crop', {mustache: 'thin'})};
export const Student1: Character = {name: 'student1', scale: 0.99, ...inSuit(GRAY), Head: face('part', {}, undefined, undefined, ['bowler', '#3a3435', '#77706f'])};
export const Student2: Character = {name: 'student2', scale: 1.02, ...inSuit(BROWN), Head: face('crop', {mustache: 'full'})};

// The colonial government.
export const Terrero: Character = {name: 'terrero', scale: 1.03, ...inUniform('#262b3d', '#5d6580', true), Head: face('crop', {mustache: 'full', goatee: true, brow: 10}, '#3a2a20', '#7a5c46')};
export const Despujol: Character = {name: 'despujol', scale: 1.04, ...inUniform('#2b2f40', '#646c86', true), Head: face('bald', {mustache: 'curled', goatee: true, brow: 11, old: true}, ...GRAY_HAIR)};
export const Payo: Character = {name: 'payo', scale: 0.98, ...inRobe('#2a2438', '#62597a', true), Head: face('bald', {old: true}, ...GRAY_HAIR, ['skullcap', '#f1ebdc', '#ffffff'])};
export const Guard: Character = {name: 'guard', scale: 1.02, ...inUniform('#34405a', '#6f7f9f', false), Head: face('crop', {mustache: 'full', brow: 11}, '#2a1e18', '#5e483a', ['cap', '#34405a', '#6f7f9f'])};
export const Alcalde: Character = {name: 'alcalde', scale: 1, ...inSuit(WHITE, '#cfc4ab'), Head: face('part', {mustache: 'curled', brow: 11}, '#3a2a20', '#7a5c46', ['bowler', '#d8ccb0', '#fbf6e8'])};
// The military court of 1896. Types, not portraits of the real members.
export const Officer1: Character = {name: 'officer1', scale: 1.01, ...inUniform('#39423c', '#6f7d72', true), Head: face('bald', {mustache: 'full', brow: 12, old: true}, ...GRAY_HAIR)};
export const Officer2: Character = {name: 'officer2', scale: 1, ...inUniform('#39423c', '#6f7d72', true), Head: face('part', {mustache: 'thin', goatee: true, brow: 10}, '#3a2a20', '#7a5c46')};
export const Officer3: Character = {name: 'officer3', scale: 0.99, ...inUniform('#39423c', '#6f7d72', true), Head: face('crop', {mustache: 'full', brow: 10}, '#2a1e18', '#5e483a')};
export const Friar: Character = {name: 'friar', scale: 1, ...inRobe('#6a4a32', '#a27a58'), Head: face('bald', {brow: 11}, '#4a3426', '#8a6a52')};

// The revolution.
export const Bonifacio: Character = {name: 'bonifacio', scale: 0.99, ...inSuit({...DARK, tie: '#f1ebdc', tieLight: '#ffffff', bow: true}), Head: face('part', {brow: 10})};
export const Valenzuela: Character = {name: 'valenzuela', scale: 1, ...inSuit(WHITE), Head: face('part', {brow: 9})};
export const Katipunero1: Character = {name: 'kat1', scale: 0.98, ...inShirt('#e6dcc2', '#fbf6e8', '#c9bb98', '#8a3a30'), Head: face('crop', {}, undefined, undefined, ['straw', '', ''])};
export const Katipunero2: Character = {name: 'kat2', scale: 1, ...inShirt('#b9c0b4', '#dde6d6', '#98a294', '#4a4438'), Head: face('part', {mustache: 'thin'})};
export const Farmer: Character = {name: 'farmer', scale: 0.97, ...inShirt('#a7b7b8', '#d2dfe0', '#8a9a9c', '#6b5a42'), Head: face('crop', {}, undefined, undefined, ['straw', '', ''])};

// Today.
export const Official: Character = {name: 'official', scale: 1, ...inShirt('#f2ecdd', '#ffffff', '#e0d6bf', '#26242a', false), Head: face('part', {}, '#1f1815', '#54443b')};
export const Teacher: Character = {name: 'teacher', scale: 0.95, ...inShirt('#9db7c9', '#cfe0ea', '#7f9bb0', '#2f3550', false), Head: face('long', {}, '#1f1613', '#59443a')};
export const Pupil: Character = {name: 'pupil', scale: 0.72, headScale: 1.14, ...inShirt('#f4f1e8', '#ffffff', '#dcd6c6', '#33415e', false), Head: face('crop', {round: true, brow: 6})};
export const PupilGirl: Character = {name: 'pupilgirl', scale: 0.71, headScale: 1.14, ...inShirt('#f4f1e8', '#ffffff', '#dcd6c6', '#33415e', false), Head: face('long', {round: true, brow: 5})};
