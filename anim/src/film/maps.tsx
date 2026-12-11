import {INK, Line, Part} from '../characters/ink';
import {Overlay} from '../look/Overlay';
import coastline from './coast.json';
import {pick, Pic, RED, Text, TYPED} from './parts';

// Maps in ink. The coastlines are Natural Earth data (public domain), cut and simplified by scripts/coastlines.py.
// The lake of the Laguna map is drawn by hand. Every map says "Simplified map".
const COAST = coastline as unknown as {world: P[][]; islands: P[][]};

export type P = [number, number];
export type Projection = {lon: number; lat: number; k: number};
/** Longitude and latitude to drawing units, with the map's center at (0, 0). */
export const project = ({lon, lat, k}: Projection, [x, y]: P): P => [(x - lon) * k, -(y - lat) * k];

const coast = (pr: Projection, points: P[]) => {
  const p = points.map((q) => project(pr, q).map((n) => n.toFixed(1)).join(' '));
  return `M${p[0]} L${p.slice(1).join(' L')} Z`;
};

const SEA = '#a9c0b6';
const LAND = '#e3d0a0';

/** A compass rose. North is up on every map here. */
const Compass: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={104} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} /><circle r={92} fill="none" stroke={INK} strokeWidth={2} opacity={0.6} />
    {[45, 135, 225, 315].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 -84 L14 -16 H-14 Z" fill="#b79a5e" stroke={INK} strokeWidth={4} />)}
    {[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -128 L22 -22 L0 0 Z" fill={a ? '#f5e8c4' : RED} stroke={INK} strokeWidth={5} /><path d="M0 -128 L-22 -22 L0 0 Z" fill={a ? '#5a4632' : '#7a1d18'} stroke={INK} strokeWidth={5} /></g>)}
    <Text y={-146} size={50} weight={700}>N</Text>
  </g>
);

const MapSheet: React.FC<{sea: string; compass?: P; wet?: boolean; children: React.ReactNode}> = ({sea, compass = [-1230, 640], wet = true, children}) => (
  <>
    {[[40, 52, 0.18], [24, 32, 0.22]].map(([dx, dy, o]) => <rect key={dx} x={-1480 + dx} y={-930 + dy} width={2960} height={1860} rx={20} fill="#12060a" opacity={o} />)}
    <Part id="sheet" d="M-1480 -930 H1480 V930 H-1480 Z" fill="#efe3c4" ink={10} shade={0.1} />
    <rect x={-1420} y={-870} width={2840} height={1740} fill={sea} stroke={INK} strokeWidth={7} />
    <clipPath id="mapframe"><rect x={-1420} y={-870} width={2840} height={1740} /></clipPath>
    <g clipPath="url(#mapframe)">
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M${-1420 + i * 355} -870 V870 M-1420 ${-870 + i * 290} H1420`} stroke={INK} strokeWidth={2.5} opacity={0.16} />)}
      {wet ? Array.from({length: 60}, (_, i) => <path key={i} d={`M${-1400 + 2800 * pick(i)} ${-850 + 1700 * pick(i + 80)} q14 -16 28 0 t28 0 t28 0`} fill="none" stroke="#4f7672" strokeWidth={5} strokeLinecap="round" opacity={0.5} />) : null}
      {children}
    </g>
    <Compass x={compass[0]} y={compass[1]} />
    <Pic file="paper.jpg" x={-1480} y={-930} w={2960} h={1860} aged={false} blend="multiply" opacity={0.85} />
    <path d="M-740 -930 V930 M0 -930 V930 M740 -930 V930 M-1480 0 H1480" stroke="#5a3a1c" strokeWidth={5} opacity={0.14} /><path d="M-734 -930 V930 M6 -930 V930 M746 -930 V930 M-1480 6 H1480" stroke="#fff6dc" strokeWidth={5} opacity={0.22} />
    <path d={`M-1446 -896 H1446 V896 H-1446 Z`} fill="none" stroke={INK} strokeWidth={22} strokeDasharray="120 120" opacity={0.75} />
    <rect x={-1420} y={-870} width={2840} height={1740} fill="none" stroke={INK} strokeWidth={9} />
    <Overlay><Text x={1390} y={845} size={44} anchor="end" font={TYPED}>Simplified map</Text></Overlay>
  </>
);

const Place: React.FC<{pr: Projection; at: P; name: string; dx?: number; dy?: number; anchor?: 'start' | 'middle' | 'end'; size?: number}> = ({pr, at, name, dx = 28, dy = -18, anchor = 'start', size = 66}) => {
  const [x, y] = project(pr, at);
  return <><circle cx={x} cy={y} r={15} fill={RED} stroke={INK} strokeWidth={6} /><g stroke="#f5e8c4" strokeWidth={15} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Text x={x + dx} y={y + dy} size={size} anchor={anchor} weight={700}>{name}</Text></g></>;
};

/** The name of a region or a sea, in faint spaced letters. */
const Region: React.FC<{pr: Projection; at: P; size: number; sea?: boolean; children: string}> = ({pr, at, size, sea, children}) => {
  const [x, y] = project(pr, at);
  return <Text x={x} y={y} size={size} spacing={sea ? 4 : 14} color={sea ? '#3c5a54' : '#6b5230'} opacity={0.6}>{children}</Text>;
};

// Laguna ---------------------------------------------------------------------------------------------------------

export const LAGUNA: Projection = {lon: 121.26, lat: 14.3, k: 4300};
export const CALAMBA: P = [121.165, 14.21];
export const SANTA_CRUZ: P = [121.415, 14.272];
/** Around the lake by land: Calamba, Los Baños, Bay, Victoria, Pila, Santa Cruz. */
export const WALK: P[] = [CALAMBA, [121.2, 14.178], [121.235, 14.165], [121.285, 14.168], [121.33, 14.21], [121.365, 14.228], SANTA_CRUZ];
const LAKE: P[] = [
  [121.08, 14.52], [121.15, 14.52], [121.18, 14.46], [121.19, 14.38], [121.21, 14.33], [121.23, 14.42], [121.24, 14.49], [121.29, 14.48], [121.31, 14.44], [121.315, 14.36], [121.34, 14.34],
  [121.37, 14.41], [121.43, 14.42], [121.465, 14.4], [121.47, 14.35], [121.45, 14.31], [121.41, 14.29], [121.36, 14.25], [121.33, 14.23], [121.28, 14.19], [121.23, 14.185], [121.175, 14.22],
  [121.13, 14.28], [121.11, 14.32], [121.09, 14.35], [121.06, 14.37], [121.05, 14.41], [121.05, 14.47],
];

export const LagunaMap: React.FC<{estate?: boolean}> = ({estate}) => (
  <MapSheet sea={LAND} wet={false}>
    {Array.from({length: 70}, (_, i) => { const [x, y] = [-1390 + 2780 * pick(i + 5), -840 + 1680 * pick(i + 60)]; return <path key={i} d={`M${x} ${y} l-9 -24 M${x + 6} ${y} l2 -30 M${x + 12} ${y} l10 -22`} stroke="#8a9150" strokeWidth={5} strokeLinecap="round" opacity={0.6} />; })}
    <path d={coast(LAGUNA, LAKE)} fill="none" stroke="#c9d6b8" strokeWidth={64} strokeLinejoin="round" opacity={0.7} />
    <Part id="lake" d={coast(LAGUNA, LAKE)} fill={SEA} light="#d3e2da" ink={9} shade={0.15} />
    {estate ? <path d={coast(LAGUNA, [[121.1, 14.23], [121.16, 14.235], [121.2, 14.195], [121.19, 14.14], [121.12, 14.13], [121.08, 14.17]])} fill="rgba(161,42,34,0.16)" stroke={RED} strokeWidth={13} strokeDasharray="44 28" strokeLinejoin="round" /> : null}
    <Text x={-110} y={190} size={78} color="#3c5a54" weight={700}>Laguna de Bay</Text>
    <Place pr={LAGUNA} at={CALAMBA} name="Calamba" dx={-30} dy={-30} anchor="end" />
    <Place pr={LAGUNA} at={SANTA_CRUZ} name="Santa Cruz" dx={30} dy={60} />
    {[[-1150, 520], [-980, 610], [-1230, 660], [-560, 740], [980, 560], [1120, 660], [860, 690]].map(([x, y]) => <Line key={x} d={`M${x - 60} ${y} L${x} ${y - 78} L${x + 60} ${y}`} w={7} color="#7d6a45" />)}
  </MapSheet>
);

// The world between Madrid and Manila ------------------------------------------------------------------------------

export const WORLD: Projection = {lon: 58, lat: 27, k: 20};
export const MANILA: P = [121, 14.6];
export const BARCELONA: P = [2.2, 41.4];
export const MADRID: P = [-3.7, 40.4];
const SUEZ: P = [32.5, 30.5];
export const TO_MADRID: P[] = [MANILA, [114, 9], [106, 2.5], [103.8, 1.2], [102, 1.9], [100.4, 3.2], [98, 5.3], [95, 6.4], [80.5, 5], [60, 11], [51, 13], [43.5, 12.2], [38, 20], [33.6, 28], SUEZ, [32, 32], [20, 34.5], [11, 37.6], [7, 38.6], [5, 40.5], BARCELONA, MADRID];
export const TO_BARCELONA_AND_BACK: P[] = [...TO_MADRID.slice(0, -1), ...TO_MADRID.slice(0, -2).reverse()];
export const BERLIN: P = [13.4, 52.5];
export const HONG_KONG: P = [114.2, 22.3];
export const NOLI_ROUTE: P[] = [BERLIN, [9, 47], [6, 43], [6.5, 39], [11, 37.6], [20, 34.5], [32, 32], SUEZ, [33.6, 28], [38, 20], [43.5, 12.2], [51, 13], [60, 11], [80.5, 5], [95, 6.4], [98, 5.3], [100.4, 3.2], [102, 1.9], [103.8, 1.2], [107, 4], [112, 14], HONG_KONG, [117, 18], MANILA];

const Lands: React.FC<{pr: Projection; lands: P[][]; ink?: number}> = ({pr, lands, ink = 6}) => (
  <>
    {/* Shallow water around the coast. */}
    {[90, 46].map((w) => lands.map((l, i) => <path key={`${w}${i}`} d={coast(pr, l)} fill="none" stroke="#d5e2cf" strokeWidth={w} strokeLinejoin="round" opacity={0.4} />))}
    {lands.map((l, i) => <Part key={i} id={`land${i}`} d={coast(pr, l)} fill={LAND} light="#f5e8c4" ink={ink} shade={0.12} />)}
  </>
);

export const WorldMap: React.FC<{places: {at: P; name: string; dx?: number; dy?: number; anchor?: 'start' | 'middle' | 'end'}[]}> = ({places}) => (
  <MapSheet sea={SEA} compass={[-30, 540]}>
    <Lands pr={WORLD} lands={COAST.world} ink={5} />
    {([['EUROPE', 22, 49.5], ['AFRICA', 17, 12], ['ASIA', 92, 44]] as const).map(([n, x, y]) => <Region key={n} pr={WORLD} at={[x, y]} size={84}>{n}</Region>)}<Region pr={WORLD} at={[72, -9]} size={56} sea>Indian Ocean</Region>
    {/* Small hills and dunes, only to show land. They are not real peaks. */}
    {([[10, 22], [16, 17], [24, 22], [2, 24], [22, 12], [31, 8], [44, 24], [47, 20], [60, 33], [66, 38], [75, 38], [84, 34], [92, 33], [100, 36], [82, 47], [70, 50], [96, 50], [108, 44], [78, 22], [40, 48], [50, 55], [30, 56], [108, 28], [101, 26]] as P[]).map((q, i) => { const [x, y] = project(WORLD, q); return <path key={i} d={`M${x - 42} ${y} Q${x - 4} ${y - 62} ${x + 34} ${y} M${x + 10} ${y - 26} Q${x + 34} ${y - 48} ${x + 62} ${y}`} fill="none" stroke="#8d7444" strokeWidth={6} strokeLinecap="round" opacity={0.65} />; })}
    {places.map((p) => <Place key={p.name} pr={WORLD} {...p} />)}
  </MapSheet>
);
export const STOPS = {
  manila: {at: MANILA, name: 'Manila', dy: 72, dx: -20, anchor: 'end' as const}, singapore: {at: [103.8, 1.3] as P, name: 'Singapore', dy: 74, dx: -10, anchor: 'middle' as const},
  suez: {at: SUEZ, name: 'Suez Canal', dx: 34, dy: 0}, barcelona: {at: BARCELONA, name: 'Barcelona', dx: 36, dy: -26}, madrid: {at: MADRID, name: 'Madrid', dx: -10, dy: -34, anchor: 'middle' as const},
  berlin: {at: BERLIN, name: 'Berlin', dx: 28, dy: -10}, hongkong: {at: HONG_KONG, name: 'Hong Kong', dx: -26, dy: -22, anchor: 'end' as const},
};

export const ISLANDS: Projection = {lon: 122.6, lat: 12.1, k: 122};
export const DAPITAN: P = [123.42, 8.68];
export const TO_DAPITAN: P[] = [MANILA, [120.45, 14.3], [120.1, 13.5], [120.45, 12.6], [121.2, 11.8], [121.6, 10.3], [122.2, 9.1], [123, 8.9], DAPITAN];
export const IslandsMap: React.FC = () => (
  <MapSheet sea={SEA} compass={[1180, -560]}>
    <Lands pr={ISLANDS} lands={COAST.islands} ink={7} />
    <path d={coast(ISLANDS, LAKE)} fill={SEA} stroke={INK} strokeWidth={5} />
    {([['LUZON', 121.35, 16.9], ['VISAYAS', 127.4, 11.2], ['MINDANAO', 125.15, 7.6]] as const).map(([n, x, y]) => <Region key={n} pr={ISLANDS} at={[x, y]} size={40}>{n}</Region>)}
    <Place pr={ISLANDS} at={MANILA} name="Manila" dx={34} dy={16} />
    <Place pr={ISLANDS} at={DAPITAN} name="Dapitan, Zamboanga del Norte" dx={150} dy={-34} />
  </MapSheet>
);
