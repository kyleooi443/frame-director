import type {Character} from './Figure';
import {Eyes, Line, Part, SideEar, Skull} from './ink';
import {Shirt} from './shirt';

// Pepe: José Rizal at ten, in 1871. No photo of him at that age was found, so this is a design choice:
// the adult's hair before he learned to comb it, wider eyes, a smaller body and a bigger head.

const HAIR = '#231913';
const BAND = '#634936';

const FRONT = 'M-150 232 C-172 206 -186 158 -176 112 C-164 48 -96 2 -22 0 C-18 -18 -4 -32 18 -38 C10 -24 12 -12 22 -2 C44 -18 66 -22 86 -14 C74 -8 68 0 66 8 C126 22 168 62 176 112 C186 158 172 206 150 232 C148 206 144 186 136 168 C122 156 112 142 106 124 C84 146 54 154 30 138 C12 154 -20 156 -42 140 C-62 156 -92 158 -110 146 C-128 160 -144 196 -150 232 Z';
const SIDE = 'M-166 148 C-182 92 -142 32 -74 10 C-34 -6 8 -10 40 -4 C50 -22 70 -32 92 -32 C80 -20 78 -8 84 6 C142 26 176 92 172 160 C174 214 152 262 124 300 C108 306 92 300 84 290 C88 272 80 260 64 250 C66 220 58 194 40 186 C20 184 6 196 2 216 C0 226 -6 234 -14 238 C-22 222 -28 202 -34 184 C-54 178 -72 166 -82 152 C-104 168 -140 168 -166 148 Z';
const BACK = 'M-146 226 C-178 204 -186 152 -176 112 C-164 48 -96 2 -24 0 C-28 -16 -40 -26 -58 -32 C-32 -38 -8 -28 4 -8 C16 -22 32 -26 48 -24 C38 -16 32 -8 32 2 C110 10 164 52 176 112 C186 152 178 204 146 226 C138 258 122 284 100 302 C84 296 72 298 60 310 C40 298 20 300 4 312 C-16 300 -36 300 -54 310 C-70 298 -84 296 -100 302 C-122 284 -138 258 -146 226 Z';

const Head: Character['Head'] = ({view, blink}) => (
  <>
    <Skull view={view} />
    <Eyes view={view} closed={blink} brow={6} round />
    {view === 'front' ? (
      <Part id="hair" d={FRONT} fill={HAIR} light={BAND} ink={12} shade={0.5}>
        <path d="M-130 92 C-100 44 -40 22 30 24 C88 26 130 50 150 90 C104 60 40 46 -16 50 C-60 52 -102 68 -130 92 Z" fill={BAND} />
        <Line d="M22 -2 C34 40 36 92 30 138" w={4} />
        <Line d="M8 20 C-26 54 -42 98 -42 140" w={4} />
        <Line d="M-16 14 C-74 46 -106 98 -110 146" w={4} />
        <Line d="M46 16 C84 44 104 84 106 124" w={4} />
        <Line d="M76 22 C120 54 142 110 142 168" w={3} />
      </Part>
    ) : null}
    {view === 'side' ? (
      <>
        <Part id="hair" d={SIDE} fill={HAIR} light={BAND} ink={12} shade={0.5}>
          <path d="M-136 92 C-92 34 10 6 92 42 C130 62 150 96 154 130 C110 74 -20 40 -136 92 Z" fill={BAND} />
          <Line d="M56 10 C-20 20 -78 78 -82 152" w={4} />
          <Line d="M60 12 C10 44 -28 110 -34 184" w={4} />
          <Line d="M66 14 C104 70 122 140 112 220" w={4} />
          <Line d="M78 12 C130 60 154 130 146 206" w={3} />
        </Part>
        <SideEar />
      </>
    ) : null}
    {view === 'back' ? (
      <Part id="hair" d={BACK} fill={HAIR} light={BAND} ink={12} shade={0.5}>
        <path d="M20 26 C84 26 138 64 152 128 C118 78 72 48 20 26 Z" fill={BAND} />
        <Line d="M2 4 C-60 40 -118 110 -130 190" w={4} />
        <Line d="M4 8 C-24 90 -52 200 -54 306" w={4} />
        <Line d="M8 8 C14 100 12 210 4 306" w={4} />
        <Line d="M16 6 C54 90 70 200 60 304" w={4} />
        <Line d="M26 8 C92 60 130 120 136 190" w={3} />
      </Part>
    ) : null}
  </>
);

export const Pepe: Character = {
  name: 'pepe',
  scale: 0.74,
  headScale: 1.14,
  sleeve: {color: '#f3ecdb', light: '#fffdf4', w: [74, 70, 64], length: 220, cuff: '#e2d8bf'},
  trousers: {color: '#8a7352', light: '#b39a72'},
  shoe: {color: '#5b3f2a', light: '#8a6748', bareFoot: true},
  Body: ({view}) => <Shirt view={view} color="#f3ecdb" light="#fffdf4" band="#e2d8bf" />,
  Head,
};
