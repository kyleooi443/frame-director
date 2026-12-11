import type {Character} from './Figure';
import {Eyes, Line, Mirror, Part, SideEar, Skull, type View} from './ink';

// Doña Teodora Alonso in her mid-forties, in 1871-72. From two public-domain photos (licenses.csv), both taken
// later in her life: hair pulled tight behind the head from a center part, a lace-edged white shawl crossed over
// the chest, a dark wide-sleeved blouse and a long skirt with a fine check.

const HAIR = '#1f1816';
const BAND = '#58473d';
const BLOUSE = '#5a3e35';
const BLOUSE_LIGHT = '#8d6a5a';
const SKIRT = '#4a3d4a';
const SKIRT_LIGHT = '#75647a';
const SHAWL = '#efe9dc';

const Check: React.FC = () => (
  <g opacity={0.35}>
    {[620, 660, 700, 740, 780, 820, 860, 900].map((y) => <Line key={y} d={`M-190 ${y - 4} C-60 ${y + 10} 60 ${y + 10} 190 ${y - 4}`} w={3} color="#b9a6b6" />)}
    {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => <Line key={i} d={`M${i * 17} 560 C${i * 24} 680 ${i * 29} 820 ${i * 31} 950`} w={3} color="#b9a6b6" />)}
  </g>
);

const Body: React.FC<{view: View}> = ({view}) => (
  <>
    <Part id="slippers" d={view === 'side' ? 'M-112 922 C-146 926 -152 958 -136 960 L-30 960 V922 Z' : 'M-84 920 C-96 944 -92 960 -70 960 L-14 960 L0 936 L14 960 L70 960 C92 960 96 944 84 920 Z'} fill="#33251f" light="#6b5246" />
    <Part
      id="skirt"
      d={view === 'side'
        ? 'M-82 560 C-102 680 -122 820 -132 928 C-60 950 70 952 152 928 C142 820 120 680 92 560 Z'
        : 'M-96 560 C-128 680 -154 820 -166 928 C-70 952 70 952 166 928 C154 820 128 680 96 560 Z'}
      fill={SKIRT} light={SKIRT_LIGHT}
    >
      <Check />
      <Line d="M-50 600 C-66 720 -78 830 -82 940" />
      <Line d="M22 600 C30 720 32 830 28 944" />
      <Line d="M76 620 C96 730 106 830 112 934" w={3} />
    </Part>
    <Part
      id="blouse"
      d={view === 'side'
        ? 'M-30 340 C-76 356 -94 398 -96 452 C-96 510 -94 550 -92 592 C-40 608 50 608 100 592 C102 540 104 500 102 460 C100 398 86 358 46 342 Z'
        : 'M0 340 L-64 346 C-106 352 -124 370 -126 404 C-124 480 -112 540 -108 592 C-50 610 50 610 108 592 C112 540 124 480 126 404 C124 370 106 352 64 346 Z'}
      fill={BLOUSE} light={BLOUSE_LIGHT}
    >
      <Line d="M-60 560 C-40 568 -20 570 0 568" w={3} />
    </Part>
  </>
);

/** Scalloped lace hem along a list of points. */
const lace = (points: [number, number][]) =>
  points.slice(1).map(([x, y], i) => {
    const [x0, y0] = points[i];
    const [u, v] = [(y0 - y) * 0.667, (x - x0) * 0.667]; // control points of a half circle
    return `C${x0 + u} ${y0 + v} ${x + u} ${y + v} ${x} ${y}`;
  }).join(' ');

const Shawl: React.FC<{view: View}> = ({view}) => {
  if (view === 'side') {
    return (
      <Part id="shawl" d={`M-70 338 L48 338 C92 350 118 384 122 430 ${lace([[122, 430], [104, 452], [82, 468], [58, 480], [32, 488], [6, 494], [-20, 500], [-46, 510], [-70, 526], [-94, 546]])} C-104 480 -98 396 -70 338 Z`} fill={SHAWL} light="#ffffff" shade={0.35} ink={9}>
        <Line d="M-60 352 C-40 410 -52 470 -88 522" />
        <Line d="M-30 372 C10 420 60 436 106 432" w={3} />
        <Line d="M-30 400 C0 440 40 458 80 456" w={3} />
      </Part>
    );
  }
  if (view === 'back') {
    return (
      <Part id="shawl" d={`M-60 336 H60 C120 346 162 384 172 436 ${lace([[172, 436], [148, 452], [124, 470], [100, 490], [76, 512], [52, 536], [30, 558], [12, 576], [-12, 576], [-30, 558], [-52, 536], [-76, 512], [-100, 490], [-124, 470], [-148, 452], [-172, 436]])} C-162 384 -120 346 -60 336 Z`} fill={SHAWL} light="#ffffff" shade={0.35} ink={9}>
        <Line d="M0 372 C4 440 2 500 0 560" w={3} />
        <Line d="M-120 400 C-80 440 -40 490 -14 540" w={3} />
        <Line d="M120 400 C80 440 40 490 14 540" w={3} />
      </Part>
    );
  }
  const half = `M-62 336 C-122 346 -164 384 -174 436 ${lace([[-174, 436], [-152, 454], [-130, 472], [-108, 488], [-86, 504], [-62, 520], [-38, 536], [-12, 550], [14, 562]])} C26 530 20 510 8 490 C-26 450 -48 400 -44 336 Z`;
  return (
    <>
      <Mirror><Part id="shawl_L" d={half} fill={SHAWL} light="#ffffff" shade={0.35} ink={9}><Line d="M-120 384 C-100 430 -60 480 -16 520" w={3} /></Part></Mirror>
      <Part id="shawl_R" d={half} fill={SHAWL} light="#ffffff" shade={0.35} ink={9}>
        <Line d="M-120 384 C-100 430 -60 480 -16 520" w={3} />
        <Line d="M-84 366 C-70 416 -40 466 0 506" w={3} />
      </Part>
      <Part id="brooch" d="M-12 492 C-12 474 14 474 14 492 C14 510 -12 510 -12 492 Z" fill="#b08d4a" light="#e0c27c" ink={6} />
    </>
  );
};

const FRONT = 'M-152 216 C-174 182 -180 132 -166 94 C-146 38 -82 4 0 2 C82 4 146 38 166 94 C180 132 174 182 152 216 C150 172 126 124 70 98 C38 82 14 68 0 46 C-14 68 -38 82 -70 98 C-126 124 -150 172 -152 216 Z';
const SIDE = 'M-146 122 C-132 56 -68 8 10 2 C92 0 152 44 168 112 C180 170 164 246 128 300 C106 306 88 294 78 272 C78 230 64 190 38 184 C-12 180 -86 164 -146 122 Z';
const BACK = 'M-150 218 C-178 190 -182 140 -168 96 C-146 38 -82 4 0 2 C82 4 146 38 168 96 C182 140 178 190 150 218 C142 258 120 290 92 306 C40 318 -40 318 -92 306 C-120 290 -142 258 -150 218 Z';

const Head: Character['Head'] = ({view, blink}) => (
  <>
    {view === 'side' ? (
      <Part id="bun" d="M112 196 C112 152 206 148 212 206 C216 258 132 268 112 232 Z" fill={HAIR} light={BAND} ink={11}><Line d="M132 176 C172 168 192 196 182 226 C170 244 146 240 142 222" /></Part>
    ) : null}
    <Skull view={view} />
    <Eyes view={view} closed={blink} brow={6} size={1.1} />
    {/* A soft line under each eye for her age. */}
    {view === 'front' ? <><Line d="M-62 252 C-54 257 -44 258 -36 255" w={3} /><Line d="M40 255 C48 258 58 257 66 252" w={3} /></> : null}
    {view === 'side' ? <Line d="M-120 252 C-114 257 -106 258 -100 255" w={3} /> : null}
    {view === 'front' ? (
      <Part id="hair" d={FRONT} fill={HAIR} light={BAND} ink={12} shade={0.5}>
        <path d="M22 22 C88 24 138 62 152 124 C114 80 70 50 22 22 Z" fill={BAND} />
        <path d="M-22 22 C-84 26 -130 60 -146 112 C-110 76 -66 50 -22 22 Z" fill={BAND} opacity={0.6} />
        <Line d="M0 4 V46" w={6} />
        <Line d="M-6 34 C-60 60 -124 92 -154 168" w={4} />
        <Line d="M6 34 C60 60 124 92 154 168" w={4} />
        <Line d="M-8 22 C-70 36 -130 66 -160 120" w={3} />
        <Line d="M8 22 C70 36 130 66 160 120" w={3} />
      </Part>
    ) : null}
    {view === 'side' ? (
      <>
        <Part id="hair" d={SIDE} fill={HAIR} light={BAND} ink={12} shade={0.5}>
          <path d="M-70 52 C10 8 110 22 146 104 C90 60 10 44 -70 52 Z" fill={BAND} />
          <Line d="M-118 92 C-30 70 80 100 146 186" w={4} />
          <Line d="M-130 112 C-40 112 60 130 136 206" w={4} />
          <Line d="M-60 148 C10 154 80 170 128 222" w={3} />
        </Part>
        <SideEar />
      </>
    ) : null}
    {view === 'back' ? (
      <>
        <Part id="hair" d={BACK} fill={HAIR} light={BAND} ink={12} shade={0.5}>
          <path d="M24 22 C90 28 140 68 152 136 C116 84 72 50 24 22 Z" fill={BAND} />
          {['M-60 40 C-40 90 -20 130 -10 160', 'M60 40 C40 90 20 130 10 160', 'M-140 110 C-100 130 -70 160 -50 190', 'M140 110 C100 130 70 160 50 190', 'M-130 230 C-100 226 -76 222 -54 216', 'M130 230 C100 226 76 222 54 216', 'M-70 300 C-56 280 -42 264 -30 252', 'M70 300 C56 280 42 264 30 252'].map((d) => <Line key={d} d={d} />)}
        </Part>
        <Part id="bun" d="M-66 206 C-66 120 66 120 66 206 C66 284 -66 284 -66 206 Z" fill={HAIR} light={BAND} ink={11}><Line d="M-40 206 C-38 158 34 158 38 204 C38 244 -20 246 -18 212 C-16 190 14 190 14 208" /></Part>
      </>
    ) : null}
  </>
);

export const Teodora: Character = {
  name: 'teodora',
  scale: 0.93,
  // Wide bell sleeves; the hand comes out below them.
  sleeve: {color: BLOUSE, light: BLOUSE_LIGHT, w: [76, 92, 124], length: 214},
  shoe: {color: '#33251f', light: '#6b5246'},
  Body,
  Over: Shawl,
  Head,
};
