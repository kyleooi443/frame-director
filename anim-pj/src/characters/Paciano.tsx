import type {Character} from './Figure';
import {Eyes, Line, Part, SideEar, Skull} from './ink';
import {Shirt} from './shirt';

// Paciano at about 20, in 1871. No usable photo was found, so the face and clothes are a design choice.
// He has his brother's coloring, but flatter hair parted on the other side, heavier brows and a dark shirt band.

const HAIR = '#1d1715';
const BAND = '#54443b';

const FRONT = 'M-150 226 C-170 204 -182 164 -176 122 C-172 74 -142 34 -98 22 C-88 8 -74 2 -60 4 C-8 -22 78 -14 122 22 C162 44 184 96 178 144 C180 180 168 208 150 226 C148 196 144 172 136 152 C112 152 62 138 18 116 C-18 100 -46 82 -62 62 C-76 98 -108 124 -130 146 C-142 170 -148 200 -150 226 Z';
const SIDE = 'M-160 138 C-176 92 -142 34 -88 12 C-30 -16 70 -14 120 28 C168 70 180 140 168 200 C162 250 146 290 122 320 C106 326 92 318 84 304 C88 278 80 262 64 250 C66 220 58 194 40 186 C20 184 6 196 2 216 C0 232 -6 244 -14 250 C-22 228 -26 202 -30 180 C-42 152 -92 146 -160 138 Z';
const BACK = 'M-146 222 C-176 202 -184 150 -175 112 C-164 50 -96 4 0 2 C96 4 164 50 175 112 C184 150 176 202 146 222 C140 262 124 296 100 318 C60 330 -60 330 -100 318 C-124 296 -140 262 -146 222 Z';

const Head: Character['Head'] = ({view, blink}) => (
  <>
    <Skull view={view} />
    <Eyes view={view} closed={blink} brow={11} />
    {view === 'front' ? (
      <Part id="hair" d={FRONT} fill={HAIR} light={BAND} ink={12} shade={0.5}>
        <path d="M-40 24 C20 8 92 24 132 74 C146 92 152 112 152 128 C126 88 60 48 -40 24 Z" fill={BAND} />
        <path d="M-40 50 C20 60 82 88 118 130 C70 116 4 92 -40 50 Z" fill={BAND} opacity={0.6} />
        <Line d="M-60 4 C-68 24 -68 44 -62 62" w={6} />
        <Line d="M-56 36 C20 40 96 78 134 142" w={4} />
        <Line d="M-76 34 C-112 62 -138 100 -146 150" w={4} />
        <Line d="M150 96 C160 130 160 168 152 198" w={4} />
      </Part>
    ) : null}
    {view === 'side' ? (
      <>
        <Part id="hair" d={SIDE} fill={HAIR} light={BAND} ink={12} shade={0.5}>
          <path d="M-98 40 C-20 0 78 10 130 80 C70 42 -10 30 -98 40 Z" fill={BAND} />
          <path d="M40 74 C104 88 146 138 148 204 C128 152 92 108 40 74 Z" fill={BAND} opacity={0.6} />
          <Line d="M-140 110 C-60 60 60 60 136 150" w={4} />
          <Line d="M-96 130 C-20 98 70 112 116 190" w={4} />
          <Line d="M78 216 C96 246 104 280 102 314" w={4} />
        </Part>
        <SideEar />
      </>
    ) : null}
    {view === 'back' ? (
      <Part id="hair" d={BACK} fill={HAIR} light={BAND} ink={12} shade={0.5}>
        <path d="M-40 26 C40 8 120 40 148 122 C108 66 40 38 -40 26 Z" fill={BAND} />
        <Line d="M30 70 C-30 60 -100 100 -134 170" w={4} />
        <Line d="M30 70 C80 76 120 112 138 166" w={4} />
        <Line d="M-10 100 C-30 180 -34 250 -30 320" w={4} />
        <Line d="M40 100 C56 180 54 250 40 320" w={4} />
      </Part>
    ) : null}
  </>
);

export const Paciano: Character = {
  name: 'paciano',
  scale: 1.02,
  sleeve: {color: '#e9e0ca', light: '#fbf6e8', w: [74, 70, 64], length: 236, cuff: '#d8ccb0'},
  trousers: {color: '#403a3c', light: '#645c60'},
  shoe: {color: '#241f20', light: '#57504f'},
  Body: ({view}) => <Shirt view={view} color="#e9e0ca" light="#fbf6e8" band="#8a7a5c" />,
  Head,
};
