import {INK, Line, Part} from '../characters/ink';
import {RED, Text, TYPED} from './parts';

// Hand-drawn maps. The coastlines are simplified from longitude and latitude points, so every map says "Simplified map".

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

const MapSheet: React.FC<{sea: string; children: React.ReactNode}> = ({sea, children}) => (
  <>
    <Part id="sheet" d="M-1480 -930 H1480 V930 H-1480 Z" fill="#efe3c4" ink={10} shade={0.1} />
    <rect x={-1420} y={-870} width={2840} height={1740} fill={sea} stroke={INK} strokeWidth={7} />
    <clipPath id="mapframe"><rect x={-1420} y={-870} width={2840} height={1740} /></clipPath>
    <g clipPath="url(#mapframe)">{children}</g>
    <rect x={-1420} y={-870} width={2840} height={1740} fill="none" stroke={INK} strokeWidth={9} />
    <Text x={1390} y={845} size={44} anchor="end" font={TYPED}>Simplified map</Text>
  </>
);

const Place: React.FC<{pr: Projection; at: P; name: string; dx?: number; dy?: number; anchor?: 'start' | 'middle' | 'end'; size?: number}> = ({pr, at, name, dx = 28, dy = -18, anchor = 'start', size = 66}) => {
  const [x, y] = project(pr, at);
  return <><circle cx={x} cy={y} r={15} fill={RED} stroke={INK} strokeWidth={6} /><Text x={x + dx} y={y + dy} size={size} anchor={anchor} weight={700}>{name}</Text></>;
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
  <MapSheet sea={LAND}>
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
export const TO_MADRID: P[] = [MANILA, [114, 9], [106, 2.5], [103.8, 1.2], [99, 4], [94, 6.5], [80, 5], [60, 11], [51, 13], [43.5, 12.2], [38, 20], [33.6, 28], SUEZ, [32, 32], [20, 34.5], [11, 38], [5, 40.5], BARCELONA, MADRID];
export const TO_BARCELONA_AND_BACK: P[] = [...TO_MADRID.slice(0, -1), ...TO_MADRID.slice(0, -2).reverse()];
export const BERLIN: P = [13.4, 52.5];
export const HONG_KONG: P = [114.2, 22.3];
export const NOLI_ROUTE: P[] = [BERLIN, [9, 47], [6, 43], [11, 38.5], [20, 34.5], [32, 32], SUEZ, [33.6, 28], [38, 20], [43.5, 12.2], [51, 13], [60, 11], [80, 5], [94, 6.5], [99, 4], [103.8, 1.2], [107, 4], [112, 14], HONG_KONG, [117, 18], MANILA];

const LANDS: P[][] = [
  // Africa
  [[-5.9, 35.8], [-9.8, 31.5], [-13, 27.7], [-17, 21], [-17.4, 14.7], [-13.3, 9], [-7.5, 4.4], [-2, 4.8], [4.4, 6.4], [8.5, 4.5], [9.7, 1], [9, -1], [12, -5], [13.5, -20], [36, -20], [40.5, -10], [39.2, -6], [40, -2.5], [44, 1.5], [48, 5], [51.2, 11.8], [44, 10.5], [43, 12.5], [39.5, 15.5], [37.2, 20], [35.5, 24], [33, 28], [32.4, 29.9], [32.2, 31.2], [29, 31], [25, 31.6], [20, 31], [19, 30.3], [15.5, 32.3], [11, 33.5], [10.5, 37], [3, 36.9], [-2, 35.2]],
  // Asia and Europe
  [[32.7, 31.2], [32.7, 29.9], [34.2, 27.8], [34.9, 29.5], [36.5, 26], [39, 21.5], [42.7, 16.5], [43.5, 12.8], [48, 14], [52, 16], [55.5, 17.8], [59.8, 22.5], [56.4, 26.3], [54, 24.2], [51.5, 25], [50, 26.5], [48, 30], [50.5, 30], [52, 27.8], [56.5, 27], [61.5, 25.1], [66.7, 25], [68, 23.7], [70.3, 20.9], [72.8, 20], [73, 17], [74.8, 13], [76.3, 9.7], [77.5, 8.1], [79.8, 10.3], [80.2, 13.5], [80.3, 15.7], [82.3, 16.8], [85, 19.7], [87, 21.4], [90, 22], [92, 21.5], [94.3, 18], [94.4, 16], [97.5, 16.5], [98.6, 12], [98.3, 8], [100.3, 5.5], [101.3, 3], [103.5, 1.6], [104.2, 2.8], [103.4, 4.5], [102.2, 6.3], [100.5, 7.5], [99.3, 10], [100, 13.4], [102.5, 12], [105, 8.7], [106.8, 10.4], [109.2, 12], [108.8, 15.5], [106.5, 18], [106, 20], [108, 21.6], [110.3, 21], [114.2, 22.5], [117, 23.5], [119.5, 25.5], [121.8, 29], [121, 32], [119.3, 35], [122.5, 37], [118, 38.5], [121.5, 40.5], [125, 39.7], [126.5, 37], [126.4, 34.4], [129.2, 35.3], [129, 38.5], [130.7, 42.3], [140, 48], [140, 75], [28, 75], [28, 60], [23, 59.3], [21, 57], [21, 55], [14.5, 54], [11, 54], [10.5, 57.5], [8.2, 56.5], [8.7, 53.9], [4.7, 52.8], [1.6, 50.8], [-1.5, 49.6], [-4.7, 48.5], [-1.2, 46], [-1.6, 43.4], [-8.8, 43.3], [-9.3, 38.7], [-8.9, 37], [-6.3, 36.5], [-5.4, 36.2], [-2, 36.8], [-0.5, 38.4], [0.2, 40], [3.2, 42], [4.8, 43.4], [7.5, 43.8], [10.2, 43.5], [12.4, 41.7], [15.7, 40], [16, 38], [18.4, 40], [16, 41.7], [13.5, 43.6], [12.5, 45.4], [14.5, 45], [18.5, 42.3], [19.8, 40], [22, 37], [24, 38], [23, 40.5], [26, 40.8], [27, 39], [27.5, 36.8], [30.5, 36.5], [36, 36.5], [35.5, 33], [34.5, 31.5]],
  [[-5.5, 50], [1.3, 51.2], [0.3, 53], [-2, 55.8], [-2, 57.6], [-5, 58.5], [-5.5, 56], [-3.2, 54.8], [-4.5, 53], [-3, 51.5]],
  [[5, 59], [8, 58], [11, 59], [13, 55.5], [18.5, 60], [17.5, 75], [5, 75]],
  [[95.3, 5.6], [103.8, -1], [106, -5.8], [102, -4], [98.5, 1.8]], [[109, 1.5], [113, 3.2], [117, 7], [119, 5], [117.5, 1], [116, -4], [110.2, -2.8]], [[79.9, 9.6], [81.8, 7.5], [80.6, 5.9], [79.8, 7.5]],
  [[120.2, 23], [121.6, 25.2], [121, 22]], [[8.3, 41], [9.6, 40.8], [9.4, 39.2], [8.5, 39]], [[12.6, 38], [15.5, 38.1], [15.1, 36.7]], [[23.6, 35.5], [26.2, 35.2], [24.5, 34.9]],
];
const LUZON: P[] = [[120.3, 16], [120.4, 17.6], [120.6, 18.5], [122.2, 18.5], [122.3, 16.9], [121.5, 15.9], [121.6, 14.8], [121.75, 14.1], [122.8, 14.2], [123.9, 13.6], [124.1, 12.6], [123.3, 13], [122.6, 13.3], [121.8, 13.7], [120.7, 13.8], [120.6, 14.3], [120.95, 14.55], [120.5, 14.5], [120.1, 14.9], [119.9, 15.9]];
const MINDANAO: P[] = [[122, 7], [122.2, 7.9], [123, 8.5], [123.45, 8.7], [123.8, 8.1], [124.7, 8.6], [125.4, 9.8], [126.2, 9], [126.5, 7.4], [126.1, 6.3], [125.6, 7], [125.4, 5.6], [124.4, 6.2], [124, 7.3], [123.4, 7.5], [122.7, 7.6]];
const VISAYAS: P[][] = [
  [[121.9, 11.9], [123.1, 11.6], [122.6, 10.7], [121.95, 10.5]], [[122.9, 10.9], [123.5, 10.9], [123.2, 9.4], [122.5, 9.6]], [[123.9, 11.2], [124.05, 10.5], [123.4, 9.5], [123.5, 10.2]],
  [[124.3, 11.5], [125, 11.2], [125.2, 10.2], [124.7, 10.2]], [[124.3, 12.5], [125.3, 12.5], [125.7, 11.1], [125, 11.3]], [[123.8, 9.9], [124.5, 10.1], [124.5, 9.7], [123.9, 9.6]],
  [[120.4, 13.4], [121.2, 13.4], [121.5, 12.6], [121.1, 12.2]], [[119.5, 11.3], [119.4, 10.4], [117.3, 8.4], [117.6, 9.1]],
];

const Lands: React.FC<{pr: Projection; lands: P[][]; ink?: number}> = ({pr, lands, ink = 6}) => (
  <>{lands.map((l, i) => <Part key={i} id={`land${i}`} d={coast(pr, l)} fill={LAND} light="#f5e8c4" ink={ink} shade={0.12} />)}</>
);

export const WorldMap: React.FC<{places: {at: P; name: string; dx?: number; dy?: number; anchor?: 'start' | 'middle' | 'end'}[]}> = ({places}) => (
  <MapSheet sea={SEA}>
    <Lands pr={WORLD} lands={[...LANDS, LUZON, MINDANAO, ...VISAYAS]} />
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
export const TO_DAPITAN: P[] = [MANILA, [120.45, 14.3], [120.2, 13.5], [121.4, 12.1], [121.7, 10.3], [122.2, 9.1], [123, 8.9], DAPITAN];
export const IslandsMap: React.FC = () => (
  <MapSheet sea={SEA}>
    <Lands pr={ISLANDS} lands={[LUZON, MINDANAO, ...VISAYAS]} ink={8} />
    <Place pr={ISLANDS} at={MANILA} name="Manila" dx={34} dy={16} />
    <Place pr={ISLANDS} at={DAPITAN} name="Dapitan, Zamboanga del Norte" dx={36} dy={-24} />
  </MapSheet>
);
