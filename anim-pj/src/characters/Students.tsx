import type {Character} from './Figure';
import {Line, Part, Skull} from './ink';
import {Shirt} from './shirt';

// The boys Rizal taught in Dapitan. Simple figures, seen only from behind, so no face is made up for them.

const HAIR = '#1f1713';
const BAND = '#4f3a2c';
const CUTS = [
  'M-148 226 C-178 204 -186 152 -176 112 C-164 44 -92 4 0 2 C92 4 164 44 176 112 C186 152 178 204 148 226 C140 262 112 288 78 296 C30 306 -30 306 -78 296 C-112 288 -140 262 -148 226 Z',
  'M-150 214 C-180 190 -184 146 -172 108 C-176 80 -156 56 -130 48 C-118 18 -80 6 -48 12 C-20 -8 24 -8 50 10 C84 4 122 18 132 50 C158 58 176 82 172 110 C184 148 178 192 150 214 C146 244 128 268 98 276 C60 284 -60 284 -98 276 C-128 268 -146 244 -150 214 Z',
  'M-146 232 C-176 206 -184 152 -174 108 C-160 42 -90 0 -10 4 C6 -18 34 -24 56 -18 C46 -8 42 2 44 10 C116 22 166 64 176 116 C184 156 176 206 146 232 C140 258 126 276 106 286 L88 300 L64 290 L36 306 L6 292 L-26 306 L-54 290 L-84 300 L-106 284 C-126 274 -140 256 -146 232 Z',
];

const student = (cut: number, shirt: string, light: string, trousers: string): Character => ({
  name: `student${cut}`,
  scale: 0.72,
  headScale: 1.14,
  sleeve: {color: shirt, light, w: [74, 70, 64], length: 220},
  trousers: {color: trousers, light: '#9c8a6c'},
  shoe: {color: '#5b3f2a', light: '#8a6748', bareFoot: true},
  Body: ({view}) => <Shirt view={view} color={shirt} light={light} band={light} />,
  Head: () => (
    <>
      <Skull view="back" />
      <Part id="hair" d={CUTS[cut]} fill={HAIR} light={BAND} ink={12} shade={0.5}>
        <path d="M-20 34 C60 22 130 56 150 124 C112 80 50 48 -20 34 Z" fill={BAND} />
        <Line d="M0 30 C-40 90 -70 190 -70 280" w={4} />
        <Line d="M6 30 C14 110 14 210 4 286" w={4} />
        <Line d="M14 30 C60 90 84 190 76 280" w={4} />
      </Part>
    </>
  ),
});

export const STUDENTS = [
  student(0, '#d8cba8', '#f4ecd2', '#6f5d42'),
  student(1, '#b7c2b0', '#dde6d6', '#5a4a38'),
  student(2, '#d9b58c', '#f3dabb', '#4f4a44'),
];
