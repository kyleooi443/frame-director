import {Figure} from '../characters/Figure';
import {Line, Part} from '../characters/ink';
import {idle, walk} from '../characters/motions';
import {Burgos, DelPilar, Farmer, Guard, LopezJaena, Student2, Zamora} from '../characters/People';
import {Teodora} from '../characters/Teodora';
import type {OnScreen, V3} from '../look/World';
import {Stage, type Stand} from './desk';
import {LAGUNA, LagunaMap, project, STOPS, TO_MADRID, WALK, WORLD, WorldMap, type P, type Projection} from './maps';
import {Doc, Pic, RED, ramp, Text, TYPED, useShot} from './parts';

// Maps and papers that lie on the desk, and the parts that other scenes share.

/** A name on a paper strip. */
export const Tag: React.FC<{x: number; y: number; at?: number; w?: number; children: string}> = ({x, y, at = 0.3, w, children}) => {
  const {t} = useShot();
  const width = w ?? children.length * 21 + 56;
  return (
    <g transform={`translate(${x} ${y})`} opacity={ramp(t, at, at + 0.35)}>
      <Part id={`tag${children}`} d={`M${-width / 2} -38 H${width / 2} V30 H${-width / 2} Z`} fill="#efe3c4" ink={6} shade={0.1} />
      <Text y={14} size={42}>{children}</Text>
    </g>
  );
};

/** A name above a person at `at` (the floor under them). It follows them while the camera moves. */
export const Name: React.FC<{on: OnScreen; at: V3; from?: number; high?: number; /** The highest place on the screen, under the year and the place name. */ top?: number; children: string}> = ({on, at: [x, y, z], from, high = 1.82, top = 175, children}) => {
  const [u, v] = on([x, y + high, z]);
  const half = children.length * 10.5 + 28;
  return <Tag x={Math.min(1860 - half, Math.max(60 + half, u))} y={Math.min(700, Math.max(top, v))} at={from}>{children}</Tag>;
};

/** The part of a route that is already traveled, with a moving point at its end. `show` goes from 0 to 1. */
export const route = (pr: Projection, points: P[], show: number) => {
  const p = points.map((q) => project(pr, q));
  const len = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
  let left = show * len.reduce((a, b) => a + b, 0);
  const done: P[] = [p[0]];
  let left2 = false;
  for (let i = 0; i < len.length && left > 0; i++) {
    const k = Math.min(1, left / len[i]);
    done.push([p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k]);
    left2 = p[i + 1][0] < p[i][0];
    left -= len[i];
  }
  return {d: `M${done.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join(' L')}`, end: done[done.length - 1], toLeft: left2};
};

export const RouteLine: React.FC<{d: string; w?: number}> = ({d, w = 14}) => <path d={d} fill="none" stroke={RED} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${w * 2.6} ${w * 1.9}`} />;

export const Ship: React.FC<{at: P; toLeft: boolean; size?: number}> = ({at: [x, y], toLeft, size = 1}) => (
  <g transform={`translate(${x} ${y - 20}) scale(${toLeft ? size : -size} ${size})`}>
    {[0, 1, 2].map((i) => <circle key={i} cx={34 + i * 46} cy={-150 - i * 26} r={20 + i * 8} fill="#5a4b42" opacity={0.5 - i * 0.13} />)}
    <Part id="funnel" d="M-10 -120 H26 V-50 H-10 Z" fill="#a12a22" light="#d3655b" ink={7} />
    <Line d="M-70 -50 V-150 M82 -50 V-140" w={8} />
    <Part id="deck" d="M-60 -62 H70 V-30 H-60 Z" fill="#f1e6cc" ink={7} />
    <Part id="hull" d="M-128 -36 H120 C118 -2 104 20 84 26 H-78 C-104 18 -122 -8 -128 -36 Z" fill="#3a2d2b" light="#7d6a60" ink={8} />
  </g>
);

/** A place of a map, for things that stand on it. `size` and `at` are the scale and the center of the map on the desk. */
const onMap = ([x, y]: P, size: number, at: P) => ({x: at[0] + size * x, y: at[1] + size * y});
export const shipOnMap = (end: P, toLeft: boolean, show = 1, size = 0.64, at: P = [960, 540]): Stand => ({...onMap(end, size, at), size: 0.95, node: <g opacity={show} transform="translate(0 -50) scale(1.5)"><Ship at={[0, 0]} toLeft={toLeft} /></g>});

/** 1.5: Teodora walks the red line around the lake. */
export const LongWalk: React.FC = () => {
  const {t, dur} = useShot();
  const show = ramp(t, dur * 0.12, dur * 0.82);
  const r = route(LAGUNA, WALK, show);
  const behind = route(LAGUNA, WALK, Math.max(0, show - 0.2)).end;
  const moving = show > 0 && show < 1;
  return (
    <Stage
      zoom={[1.02, 1.22]} focus={[1060, 640]} stand={[
        {...onMap(behind, 0.62, [960, 500]), x: 960 + 0.62 * behind[0] - 30, size: 0.78, node: <g transform="translate(0 -980) scale(-1 1)"><Figure who={Guard} view="side" pose={moving ? walk(t * 1.1 + 0.3) : idle(t)} /></g>},
        {...onMap(r.end, 0.62, [960, 500]), size: 0.86, node: <g transform="translate(0 -980) scale(-1 1)"><Figure who={Teodora} view="side" pose={{...(moving ? walk(t * 1.1, 0.8) : idle(t)), head: 5}} /></g>},
      ]}
    >
      <g transform="translate(960 500) scale(0.62)"><LagunaMap /><RouteLine d={r.d} w={20} /></g>
      <g opacity={ramp(t, dur * 0.2, dur * 0.28)}><Doc id="km" x={1500} y={110} w={420} h={130} turn={3}><Text y={22} size={66} font={TYPED} weight={700} color={RED}>50 km</Text></Doc></g>
    </Stage>
  );
};

/** 2.1: the sea route to Madrid. */
export const ToSpain: React.FC = () => {
  const {t, dur} = useShot();
  const show = ramp(t, 0.2, dur * 0.85);
  const r = route(WORLD, TO_MADRID, show);
  const ship = route(WORLD, TO_MADRID.slice(0, -1), Math.min(1, show * 1.04)); // the last leg is by land
  return (
    <Stage zoom={[1.04, 1.2]} focus={[820, 480]} tilt={[0.9, -0.5]} stand={[shipOnMap(ship.end, true, 1 - ramp(t, dur * 0.78, dur * 0.86))]}>
      <g transform="translate(960 540) scale(0.64)">
        <WorldMap places={[STOPS.manila, STOPS.singapore, STOPS.suez, STOPS.barcelona, STOPS.madrid]} />
        <RouteLine d={r.d} />
      </g>
    </Stage>
  );
};

/** The real first page of the paper (licenses.csv), printed on a sheet. */
export const FrontPage: React.FC<{id: string}> = ({id}) => (
  <Doc id={id} x={0} y={0} w={540} h={740} turn={-2}><Pic file="solidaridad.jpg" x={-254} y={-354} w={508} h={708} aged={false} blend="multiply" /></Doc>
);

/** 2.6: four demands, one drawn card per phrase. */
export const FourDemands: React.FC = () => {
  const {t, dur} = useShot();
  const cards: [number, string, React.ReactNode][] = [
    [0.27, 'A province of Spain', <g key="a" transform="translate(0 -20)"><Part id="flagpole" d="M-118 170 V-160 H-100 V170 Z" fill="#8a5d38" ink={7} /><Part id="flag" d="M-100 -150 C-30 -176 40 -120 120 -150 V10 C40 40 -30 -16 -100 10 Z" fill="#c2922f" light="#f0cf6a" ink={8} /><path d="M-100 -150 C-30 -176 40 -120 120 -150 V-108 C40 -78 -30 -134 -100 -108 Z M-100 -32 C-30 -58 40 -2 120 -32 V10 C40 40 -30 -16 -100 10 Z" fill={RED} /></g>],
    [0.5, 'Local secular priests', <g key="b" transform="translate(-74 -190) scale(0.39)"><Figure who={Zamora} view="front" pose={idle(t)} /><g transform="translate(380 0)"><Figure who={Burgos} view="front" pose={idle(t, 0.5)} /></g></g>],
    [0.64, 'Freedom of assembly', <g key="c" transform="translate(-120 -150) scale(0.35)"><g transform="translate(0 0)"><Figure who={Farmer} view="front" pose={idle(t)} /></g><g transform="translate(680 0)"><Figure who={Student2} view="front" pose={idle(t, 0.2)} /></g><g transform="translate(340 60)"><Figure who={LopezJaena} view="front" pose={{...idle(t), armR: [130, 20]}} /></g></g>],
    [0.79, 'Seats in parliament', <g key="d" transform="translate(0 -190)"><Part id="bench" d="M-190 190 C-120 130 120 130 190 190 V374 H-190 Z" fill="#7c2f28" light="#b9605a" ink={9} /><g transform="translate(0 0) scale(0.36)"><Figure who={DelPilar} view="front" pose={idle(t)} /></g><Part id="rail" d="M-200 250 H200 V374 H-200 Z" fill="#8a5d38" light="#c0926a" ink={9} /></g>],
  ];
  return (
    <Stage zoom={[1, 1.06]}>
      <g opacity={0.5} transform="translate(960 560) rotate(-7) scale(2.3)"><FrontPage id="under" /></g>
      <Doc id="head" x={960} y={118} w={1000} h={132} turn={-0.6}><Text y={22} size={60} weight={700}>La Solidaridad: the demands</Text></Doc>
      {cards.map(([at, label, art], i) => {
        const k = ramp(t, dur * at, dur * at + 0.5);
        return k ? (
          <g key={label} transform={`translate(${270 + i * 460} ${555 + 700 * (1 - k)})`}>
            <Doc id={`card${i}`} x={0} y={0} w={424} h={600} turn={[-1.6, 1.2, -1, 1.6][i]}>
              <clipPath id={`art${i}`}><rect x={-196} y={-280} width={392} height={470} /></clipPath>
              <rect x={-196} y={-280} width={392} height={470} fill="#cdb98c" />
              <g clipPath={`url(#art${i})`}>{art}</g>
              <rect x={-196} y={-280} width={392} height={470} fill="none" stroke="#17100e" strokeWidth={6} />
              <Text y={252} size={37} weight={700}>{label}</Text><Line d={`M-180 272 H${-180 + 360 * ramp(t, dur * at + 0.5, dur * at + 1)}`} w={7} color={RED} />
            </Doc>
          </g>
        ) : null;
      })}
    </Stage>
  );
};
