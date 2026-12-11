import {INK, Part} from '../characters/ink';
import {Pic, RED, Text} from './parts';

// Small drawings for cards and documents.

/** El Filibusterismo as a bound book. The cover is drawn: the only free scan we found is a modern facsimile design, not the 1891 cover. */
export const FiliBook: React.FC = () => (
  <g transform="rotate(2)">
    {[26, 18, 10].map((d) => <rect key={d} x={-215 + d * 1.4} y={-320 + d * 1.8} width={430} height={640} rx={6} fill="#12060a" opacity={0.16} />)}
    <Part id="pages" d="M-205 -312 H226 V330 H-205 Z" fill="#efe2c2" ink={7} /><path d="M219 -304 V322 M212 -308 V318" stroke="#a89468" strokeWidth={3} />
    <Part id="board" d="M-215 -320 H215 V320 H-215 Z" fill="#d3a95f" light="#f0d49a" ink={8}><Pic file="paper.jpg" x={-215} y={-320} w={430} h={640} aged={false} blend="multiply" /></Part>
    <g transform="translate(12 0)"><path d="M-160 -280 H180 V280 H-160 Z M-148 -268 H168 V268 H-148 Z" fill="none" stroke={INK} strokeWidth={4} />{[[-148, -268], [168, -268], [-148, 268], [168, 268]].map(([x, y]) => <path key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${x < 0 ? 1 : -1} ${y < 0 ? 1 : -1})`} d="M14 14 C44 12 60 26 56 52 C40 50 34 40 36 26 M14 14 C12 44 26 60 52 56" fill="none" stroke={INK} strokeWidth={5} />)}
      <Text x={10} y={-176} size={34}>J. Rizal</Text><Text x={10} y={-70} size={54} weight={700}>El</Text><Text x={10} y={-12} size={41} weight={700}>Filibusterismo</Text><path d="M-80 26 C-40 14 -20 38 10 26 C40 14 60 38 100 26" fill="none" stroke={INK} strokeWidth={5} /><Text x={10} y={222} size={36}>Gent, 1891</Text></g>
    <rect x={-215} y={-320} width={26} height={640} fill="#12060a" opacity={0.28} /><path d="M-186 -318 V318" stroke="#fff3cf" strokeWidth={3} opacity={0.5} />
  </g>
);

export const ShopIcon: React.FC = () => <><Part id="shop" d="M-100 110 V-30 H100 V110 Z" fill="#c9a878" light="#f0dcae" ink={8} /><Part id="awning" d="M-120 -30 L-96 -100 H96 L120 -30 Z" fill={RED} light="#d3655b" ink={8} /><path d="M-60 110 V20 H0 V110 Z M30 10 h50 v50 h-50 Z" fill="#4c2f26" stroke={INK} strokeWidth={7} /></>;
export const SchoolIcon: React.FC = () => <><Part id="school" d="M-110 110 V-20 H110 V110 Z" fill="#efe3c4" light="#fffbe9" ink={8} /><Part id="roof" d="M-130 -20 L0 -104 L130 -20 Z" fill="#3f6f8f" light="#8db4c9" ink={8} /><path d="M-22 110 V36 H22 V110 Z M-84 14 h40 v46 h-40 Z M44 14 h40 v46 h-40 Z" fill="#4c2f26" stroke={INK} strokeWidth={7} /></>;

export const RifleIcon: React.FC = () => <><Part id="stock" d="M-130 34 L-60 -10 L-20 6 L-104 74 Z" fill="#8a5d38" light="#c0926a" ink={7} /><Part id="barrel" d="M-60 -8 L120 -74 L126 -58 L-30 12 Z" fill="#5c6066" light="#a5aab0" ink={7} /></>;
export const CoinIcon: React.FC = () => <>{[[-50, 30], [40, 34], [-4, -22]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={46} fill="#d9b457" stroke={INK} strokeWidth={8} /><circle cx={x} cy={y} r={30} fill="none" stroke="#8a6a24" strokeWidth={6} /></g>)}</>;
