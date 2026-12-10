import {Figure} from '../characters/Figure';
import {Book, Hoe, Sheet, Suitcase} from '../characters/held';
import {Line, Part} from '../characters/ink';
import {blinks, idle, SIT, talk, walk} from '../characters/motions';
import {Paciano} from '../characters/Paciano';
import {Burgos, DelPilar, Farmer, Gomez, Guard, LopezJaena, Student1, Student2, Ventura, Zamora} from '../characters/People';
import {Pepe} from '../characters/Pepe';
import {Rizal, YoungRizal} from '../characters/Rizal';
import {Teodora} from '../characters/Teodora';
import {Cutout} from '../look/Drawing';
import {Boards, Box, Flat, Ground, Hills, Houses, Palm, Planks, Plaster, Scene, Sea, Shelf, Sky, Table, Tiles, Win} from '../look/Scene';
import {LAGUNA, LagunaMap, project, STOPS, TO_MADRID, WALK, WORLD, WorldMap, type P, type Projection} from './maps';
import {Doc, RED, ramp, Stage, Text, TYPED, useShot} from './parts';

// Drawn scenes for the opening and Acts I and II. Each one replaces a photo of the first plan.

/** A name on a paper strip. */
export const Tag: React.FC<{x: number; y: number; at?: number; w?: number; children: string}> = ({x, y, at = 0.3, w, children}) => {
  const {t} = useShot();
  const width = w ?? children.length * 21 + 56;
  return (
    <g transform={`translate(${x} ${y})`} opacity={ramp(t, at, at + 0.35)}>
      <Part id={`tag${x}`} d={`M${-width / 2} -38 H${width / 2} V30 H${-width / 2} Z`} fill="#efe3c4" ink={6} shade={0.1} />
      <Text y={14} size={42}>{children}</Text>
    </g>
  );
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

const Cane: React.FC<{n?: number; seed?: number; h?: number}> = ({n = 26, seed = 0, h = 560}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const x = -1500 + (i * 3000) / n + ((i * 37 + seed * 61) % 60);
      const tall = h + ((i * 71 + seed * 29) % 130);
      return (
        <g key={i} transform={`translate(${x} 0)`}>
          <path d={`M0 0 C6 ${-tall * 0.4} -8 ${-tall * 0.7} 4 ${-tall}`} stroke="#17100e" strokeWidth={24} fill="none" /><path d={`M0 0 C6 ${-tall * 0.4} -8 ${-tall * 0.7} 4 ${-tall}`} stroke="#9aa84e" strokeWidth={13} fill="none" />
          {[0.35, 0.55, 0.75, 1].map((k, j) => <path key={k} transform={`translate(2 ${-tall * k}) scale(${j % 2 ? -1 : 1} 1)`} d="M0 0 C40 -96 110 -120 168 -70 C112 -82 56 -40 0 18 Z" fill={j % 2 ? '#6d8a3f' : '#86a24c'} stroke="#17100e" strokeWidth={7} />)}
        </g>
      );
    })}
  </>
);

// Opening ----------------------------------------------------------------------------------------------------------

/** O2 (stage 4 scene, storyboard only): the gangplank in Manila. */
export const Boarding: React.FC = () => (
  <Scene far={2.6} unit={0.0036} x={[-0.3, 0.3]} floor={<Planks color="#8a7256" dark="#5c4936" />} back={(
    <>
      <Sky top="#e0a860" low="#f9e3a8" sun={[-900, -520]} /><Sea y={-300} />
      <Part id="hull" d="M-500 -20 L-560 -420 H1600 V-20 Z" fill="#33262a" light="#7b6468" ink={12} />
      <Line d="M-548 -350 H1600" w={16} color="#a12a22" />
      <Part id="house" d="M-260 -420 H1600 V-600 H-260 Z" fill="#efe3c4" light="#fffbe9" ink={10} />
      {Array.from({length: 8}, (_, i) => <circle key={i} cx={-160 + i * 150} cy={-510} r={34} fill="#4c5a60" stroke="#17100e" strokeWidth={11} />)}
      <Part id="funnel" d="M420 -600 L440 -960 H640 L660 -600 Z" fill="#a12a22" light="#d3655b" ink={12} /><Line d="M434 -880 H648" w={44} />
      <Line d="M-120 -600 V-1080 M1120 -600 V-1080" w={18} /><Line d="M-120 -1040 L420 -620 M-120 -1040 L-540 -420" w={6} />
    </>
  )}>
    <Cutout who={YoungRizal} view="side" flip position={[-0.5, 0, 0.1]} pose={{...walk(0.12), look: 'front', holdL: {item: <Suitcase />, hangs: true}}} />
    <Cutout who={Guard} view="side" position={[0.75, 0, 0]} pose={{armL: [52, 40], armR: [4, 8], holdL: {item: <g transform="translate(0 -60)"><Sheet /></g>, hangs: true}}} />
    <Box at={[1.5, 0.22, 0.3]} size={[0.5, 0.44, 0.5]} color="#8a5d38" />
  </Scene>
);

/** O4: the shadow of an army fades, and what stays is a student in a lecture room. */
export const NotAnArmy: React.FC = () => {
  const {t, dur} = useShot();
  const army = 1 - ramp(t, dur * 0.38, dur * 0.52);
  const x = -1.5 + 1.35 * ramp(t, 0, dur * 0.55);
  const stride = 2.4 * ramp(t, 0, dur * 0.55);
  return (
    <Scene floor={<Planks />} x={[-0.35, 0.25]} back={(
      <Plaster color="#a8b09a" rail="#5d4231">
        <Part id="board" d="M-560 -960 H700 V-340 H-560 Z" fill="#2f4038" light="#5d7568" ink={14} />
        <g transform="translate(330 -900)" fill="none" stroke="#e9eadb" strokeWidth={9} strokeLinecap="round">
          <circle cx={0} cy={50} r={44} /><path d="M0 96 V330 M-74 130 H74 M-62 170 H62 M-54 208 H54 M-44 244 H44 M-50 330 H50 M-74 130 L-104 260 L-92 380 M74 130 L104 260 L92 380 M-34 330 L-46 470 L-40 540 M34 330 L46 470 L40 540" />
        </g>
        <text x={-120} y={-760} textAnchor="middle" fontSize={96} fontFamily="Baskerville, serif" fill="#e9eadb">Medicina</text>
        <text x={-120} y={-670} textAnchor="middle" fontSize={58} fontFamily="Baskerville, serif" fill="#c9d0bd">Madrid</text>
        {[0, 1, 2].map((i) => <Line key={i} d={`M-380 ${-590 + i * 66} h${470 - i * 90}`} w={7} color="rgba(233,234,219,0.5)" />)}
        <Shelf x={900} w={480} rows={3} />
        <g opacity={0.82 * army} transform="translate(-60 -30)">
          {[-960, -520, -80, 360, 800].map((p, i) => (
            <g key={p} transform={`translate(${p} 0)`} fill="#140d14">
              <path d={`M-150 0 V-380 C-150 -470 -90 -500 -62 -520 C-118 -560 -126 -640 -96 -700 V-790 H96 V-700 C126 -640 118 -560 62 -520 C90 -500 150 -470 150 -380 V0 Z`} /><path d={`M112 -330 L${134 + (i % 2) * 8} -1010 L154 -1010 L150 -330 Z`} />
            </g>
          ))}
        </g>
      </Plaster>
    )}>
      <Table x={1.15} z={-0.5} w={1.2} top={0.6} />
      {[0, 1, 2].map((i) => <Box key={i} at={[1.0 + i * 0.03, 0.63 + i * 0.06, -0.5]} size={[0.34, 0.05, 0.24]} color={['#7c2f28', '#3f5a56', '#8a6a35'][i]} />)}
      <Cutout who={YoungRizal} view="side" flip position={[x, 0, 0.15]} pose={{...(t < dur * 0.55 ? walk(stride) : idle(t)), armL: [34, 78], look: t > dur * 0.6 ? 'front' : undefined, blink: blinks(t, 1.1, 5.2), holdL: {item: <Book />, hangs: true}}} />
    </Scene>
  );
};

// Act I ------------------------------------------------------------------------------------------------------------

/** 1.1: the rented cane land, with the map of Calamba pinned over it. */
export const CaneField: React.FC = () => {
  const {t, dur} = useShot();
  const dig = Math.sin(t * 2.6);
  const show = ramp(t, dur * 0.42, dur * 0.55);
  return (
    <Scene far={3} unit={0.0042} floor={<Ground />} x={[-0.5, 0.4]} over={(
      <g opacity={show} transform={`translate(1450 ${320 - 60 * (1 - show)}) rotate(2) scale(0.28)`}><LagunaMap estate /></g>
    )} back={<Sky sun={[820, -820]}><Hills /><g transform="translate(0 -30) scale(1 0.62)"><Cane n={30} /></g></Sky>}>
      <Flat at={[0, 0, -1.2]} box={[-1500, -760, 3000, 770]} unit={0.0024} order={0}><Cane n={22} seed={3} h={420} /></Flat>
      <Cutout who={Farmer} view="side" position={[-1.35, 0, -0.5]} pose={{armL: [44 + 12 * dig, 34], armR: [34 + 12 * dig, 40], legL: [12, 10], legR: [-12, 0], head: 8 + 2 * dig, holdL: {item: <Hoe />}}} />
      <Cutout who={Farmer} view="side" flip position={[0.95, 0, -0.85]} pose={{armL: [40 - 12 * dig, 34], armR: [30 - 12 * dig, 40], legL: [10, 10], legR: [-12, 0], head: 8 - 2 * dig, holdL: {item: <Hoe />}}} />
      <Cutout who={Teodora} view="front" position={[-0.62, 0, 0.35]} pose={{...idle(t), blink: blinks(t, 1.5, 4.8)}} />
      <Cutout who={Pepe} view="front" position={[-0.12, 0, 0.45]} pose={{...idle(t, 0.4), armR: [10, 20], blink: blinks(t, 2.6, 6.1)}} />
    </Scene>
  );
};

/** 1.4: a guard brings a paper to Teodora at the fence. The picture does not say what the dispute was about. */
export const Dispute: React.FC = () => {
  const {t, dur} = useShot();
  const arrive = ramp(t, 0, dur * 0.45);
  return (
    <Scene far={2.4} unit={0.0034} floor={<Ground />} x={[0.3, -0.2]} over={<Tag x={560} y={130}>Teodora Alonso, 1871</Tag>} back={(
      <Sky>
        <Hills /><Palm x={-1250} /><Palm x={1180} h={480} />
        <Part id="base" d="M-900 0 V-330 H420 V0 Z" fill="#b5a486" light="#e2d5b6" ink={11} /><Part id="upper" d="M-940 -330 V-700 H460 V-330 Z" fill="#8d6246" light="#bd8d63" ink={11} />
        <Part id="roof" d="M-1010 -690 L-780 -940 H300 L530 -690 Z" fill="#8a7444" light="#c7ab6c" ink={11} />
        {[-850, -560, -270, 20].map((x, i) => <Part key={x} id={`cap${i}`} d={`M${x} -640 h230 v230 h-230 Z`} fill="#f6dfa6" light="#fff6d8" ink={9} shade={0.18} />)}
        <path d="M-330 0 V-270 H-120 V0 Z" fill="#33211a" stroke="#17100e" strokeWidth={11} />
      </Sky>
    )}>
      <Flat at={[0, 0, -0.45]} box={[-1500, -330, 3000, 340]} order={0}>
        <Line d="M-1500 -220 H-260 M-1500 -110 H-260 M330 -220 H1500 M330 -110 H1500" w={26} /><Line d="M-1500 -220 H-260 M-1500 -110 H-260 M330 -220 H1500 M330 -110 H1500" w={14} color="#a97b4c" />
        {Array.from({length: 19}, (_, i) => (i > 6 && i < 11 ? null : <Part key={i} id={`post${i}`} d={`M${-1480 + i * 160} 0 v-300 h34 v300 Z`} fill="#8a5d38" light="#b98a58" ink={8} />))}
      </Flat>
      <Cutout who={Teodora} view="side" flip position={[-0.5, 0, 0.1]} pose={{...idle(t), head: -2, blink: blinks(t, 1.8, 4)}} />
      <Cutout who={Guard} view="side" position={[1.7 - 1.2 * arrive, 0, 0.1]} pose={{...(arrive < 1 ? walk(1.9 * arrive) : idle(t)), armL: [46 * ramp(t, dur * 0.4, dur * 0.55), 30], holdL: {item: <g transform="translate(0 -60)"><Sheet /></g>, hangs: true}}} />
    </Scene>
  );
};

/** 1.5: Teodora walks the red line around the lake. */
export const LongWalk: React.FC = () => {
  const {t, dur} = useShot();
  const show = ramp(t, dur * 0.12, dur * 0.82);
  const r = route(LAGUNA, WALK, show);
  const behind = route(LAGUNA, WALK, Math.max(0, show - 0.13)).end;
  const moving = show > 0 && show < 1;
  return (
    <Stage on="desk" zoom={[1, 1.08]} focus={[1000, 560]}>
      <g transform="translate(960 500) scale(0.62)">
        <LagunaMap />
        <RouteLine d={r.d} w={20} />
        <g transform={`translate(${behind[0] - 40} ${behind[1] - 356}) scale(-0.36 0.36)`}><Figure who={Guard} view="side" pose={moving ? walk(t * 1.1 + 0.3) : idle(t)} /></g>
        <g transform={`translate(${r.end[0]} ${r.end[1] - 430}) scale(-0.44 0.44)`}><Figure who={Teodora} view="side" pose={{...(moving ? walk(t * 1.1, 0.8) : idle(t)), head: 5}} /></g>
      </g>
      <g opacity={ramp(t, dur * 0.2, dur * 0.28)}><Doc id="km" x={1560} y={150} w={420} h={130} turn={3}><Text y={22} size={66} font={TYPED} weight={700} color={RED}>50 km</Text></Doc></g>
    </Stage>
  );
};

export const Candle: React.FC<{x: number; h?: number; t: number}> = ({x, h = 120, t}) => {
  const f = 1 + 0.07 * Math.sin(t * 9 + x) + 0.05 * Math.sin(t * 14.3 + x * 2);
  return (
    <g transform={`translate(${x} 0)`}>
      <circle cy={-h - 40} r={120 * f} fill="#ffcf7a" opacity={0.2} /><Part id={`candle${x}`} d={`M-15 0 V${-h} H15 V0 Z`} fill="#f4ead0" ink={7} />
      <path transform={`translate(0 ${-h - 4}) scale(1 ${f})`} d="M0 0 C-24 -18 -14 -50 0 -78 C14 -50 24 -18 0 0 Z" fill="#ffd97a" stroke="#17100e" strokeWidth={6} />
    </g>
  );
};

/** 1.6: the three priests before an altar. Names one by one, then the candles go out. No execution. */
export const ThreePriests: React.FC = () => {
  const {t, dur} = useShot();
  const dark = ramp(t, dur * 0.86, dur * 0.98);
  return (
    <>
      <Scene glow="dusk" floor={<Tiles a="#a9977a" b="#6e5746" />} x={[-0.25, 0.25]} z={[4.4, 3.7]} over={(
        <>
          <Tag x={560} y={140} at={dur * 0.45}>Mariano Gomez</Tag><Tag x={960} y={90} at={dur * 0.53}>José Burgos</Tag><Tag x={1360} y={140} at={dur * 0.63}>Jacinto Zamora</Tag>
        </>
      )} back={(
        <>
          <path d="M-1500 -1100 H1500 V0 H-1500 Z" fill="#8f7d66" /><path d="M-1500 -1100 H1500 V0 H-1500 Z" fill="url(#shade)" opacity={0.7} />
          {[-1180, -620, 620, 1180].map((x) => <Part key={x} id={`col${x}`} d={`M${x - 70} 0 V-1100 H${x + 70} V0 Z`} fill="#b3a184" light="#e6d7b4" ink={11} />)}
          <Part id="niche" d="M-430 0 V-640 C-430 -960 -200 -1060 0 -1060 C200 -1060 430 -960 430 -640 V0 Z" fill="#4a3026" light="#7d5540" ink={14} />
          <Part id="cross" d="M-30 -930 H30 V-800 H140 V-740 H30 V-470 H-30 V-740 H-140 V-800 H-30 Z" fill="#d9b457" light="#f7e7aa" ink={10} />
          <Part id="altar" d="M-560 0 V-300 H560 V0 Z" fill="#efe3c4" light="#fffbe9" ink={11} />
          <g transform="translate(0 -300)">{[-470, -330, 330, 470].map((x) => <Candle key={x} x={x} h={150} t={t} />)}</g>
          {[-900, 900].map((x) => <g key={x} transform={`translate(${x - 110} -900)`}><Part id={`glass${x}`} d="M0 520 V120 C0 20 60 -20 110 -40 C160 -20 220 20 220 120 V520 Z" fill="#6c8fa0" light="#cfe3dc" ink={12} /><Line d="M110 -30 V520 M0 180 H220 M0 350 H220" w={10} /></g>)}
        </>
      )}>
        <Cutout who={Gomez} view="front" position={[-0.82, 0, 0.1]} pose={{...idle(t), blink: blinks(t, 1.4, 5.5)}} />
        <Cutout who={Burgos} view="front" position={[0, 0, 0.35]} pose={{...idle(t, 0.3), armR: [-14, -78], holdR: {item: <Book color="#2b2523" />, hangs: true}, blink: blinks(t, 2.7, 7)}} />
        <Cutout who={Zamora} view="front" position={[0.82, 0, 0.1]} pose={{...idle(t, 0.6), blink: blinks(t, 3.8, 8)}} />
      </Scene>
      <div style={{position: 'absolute', inset: 0, background: '#070304', opacity: 0.88 * dark}} />
    </>
  );
};

/** 1.7: Burgos teaches Paciano. */
export const Mentor: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <Scene floor={<Planks />} x={[0.25, -0.25]} over={<><Tag x={560} y={120}>Father José Burgos</Tag><Tag x={1400} y={120} at={dur * 0.6}>Paciano</Tag></>} back={<Plaster color="#a98c68"><Shelf x={-1250} w={760} /><Win x={-200} /><Shelf x={520} w={760} /></Plaster>}>
      <Table x={0} z={-0.55} w={1.3} top={0.62} />
      <Box at={[-0.3, 0.65, -0.5]} size={[0.36, 0.06, 0.26]} color="#7c2f28" /><Box at={[0.25, 0.64, -0.5]} size={[0.5, 0.02, 0.32]} color="#efe3c4" />
      <Cutout who={Burgos} view="side" flip position={[-0.68, 0, 0.1]} pose={{...talk(t, ramp(t, 0.3, 0.9)), blink: blinks(t, 1.5, 4)}} />
      <Cutout who={Paciano} view="side" position={[0.62, 0, 0.1]} pose={{...idle(t), armL: [26, 72], holdL: {item: <Book color="#3f5a56" />, hangs: true}, blink: blinks(t, 2.4)}} />
    </Scene>
  );
};

/** 1.8 (stage 4 scene, storyboard only): Paciano sits Pepe down. */
export const BrothersTalk: React.FC = () => (
  <Scene glow="night" floor={<Planks />} back={<Boards><Win x={-230} sky="#2b3560" light="#51609a"><circle cx={320} cy={110} r={44} fill="#f5ead2" /></Win></Boards>}>
    <Table x={0} z={-0.55} w={0.9} top={0.6} />
    <Flat at={[0, 0.6, -0.5]} box={[-160, -300, 320, 310]}><Candle x={0} t={0} /></Flat>
    <Box at={[-0.6, 0.13, -0.12]} size={[0.5, 0.26, 0.2]} color="#6e452b" /><Box at={[0.55, 0.1, -0.12]} size={[0.42, 0.2, 0.2]} color="#6e452b" />
    <Cutout who={Paciano} view="side" flip position={[-0.6, 0, 0.1]} pose={{...SIT, armL: [56, 40], armR: [30, 40], head: 6}} />
    <Cutout who={Pepe} view="side" position={[0.5, 0, 0.1]} pose={{...SIT, armL: [34, 30], armR: [30, 30], head: -5}} />
  </Scene>
);

// Act II -----------------------------------------------------------------------------------------------------------

/** 2.1: the sea route to Madrid. */
export const ToSpain: React.FC = () => {
  const {t, dur} = useShot();
  const show = ramp(t, 0.2, dur * 0.85);
  const r = route(WORLD, TO_MADRID, show);
  const ship = route(WORLD, TO_MADRID.slice(0, -1), Math.min(1, show * 1.04)); // the last leg is by land
  return (
    <Stage on="desk" zoom={[1, 1.05]} focus={[960, 500]}>
      <g transform="translate(960 540) scale(0.64)">
        <WorldMap places={[STOPS.manila, STOPS.singapore, STOPS.suez, STOPS.barcelona, STOPS.madrid]} />
        <RouteLine d={r.d} /><g opacity={1 - ramp(t, dur * 0.78, dur * 0.86)}><Ship at={ship.end} toLeft size={0.8} /></g>
      </g>
    </Stage>
  );
};

/** 2.2: countrymen on one street, each turned away from the others. */
export const NoBrotherhood: React.FC = () => {
  const {t, dur} = useShot();
  const off = 1.1 * ramp(t, dur * 0.35, dur);
  return (
    <Scene far={2.6} unit={0.0034} floor={<Ground color="#a59a86" mark="#7f7462" />} x={[-0.2, 0.2]} over={<Tag x={960} y={110}>Madrid</Tag>} back={<Sky top="#9fb0b4"><Houses /></Sky>}>
      {[-1.75, 1.75].map((x) => <Flat key={x} at={[x, 0, -0.7]} box={[-120, -1160, 240, 1170]}><path d="M0 0 V-960" stroke="#17100e" strokeWidth={34} /><Part id="lamp" d="M-58 -960 L-40 -1100 H40 L58 -960 Z" fill="#f6dfa6" light="#fff6d8" ink={11} /><Part id="top" d="M-54 -1096 L0 -1146 L54 -1096 Z" fill="#33262a" ink={9} /><Part id="foot" d="M-46 0 V-70 H46 V0 Z" fill="#33262a" ink={9} /></Flat>)}
      <Cutout who={Student1} view="side" position={[-0.75 - off, 0, 0]} pose={{...(off ? walk(off * 1.5) : idle(t)), blink: blinks(t, 1)}} />
      <Cutout who={Student2} view="side" flip position={[0.85 + off, 0, 0]} pose={{...(off ? walk(off * 1.5 + 0.4) : idle(t)), blink: blinks(t, 1.3)}} />
      <Cutout who={Ventura} view="back" position={[0.95, 0, -0.75]} pose={idle(t)} />
      <Cutout who={YoungRizal} view="front" position={[0.12, 0, 0.35]} pose={{...idle(t, 0.4), look: t < dur * 0.45 ? 'side' : 'front', blink: blinks(t, 2.4)}} />
    </Scene>
  );
};

const Cafe: React.FC = () => <Plaster color="#a5694f" rail="#4c2f26"><Win x={-1180} sky="#2b3560" light="#51609a" /><Win x={760} sky="#2b3560" light="#51609a" /><Part id="mirror" d="M-420 -980 H420 V-440 H-420 Z" fill="#93a6a0" light="#dbe8df" ink={14} /><Line d="M-360 -560 L-120 -900 M-270 -540 L-60 -840" w={12} color="#e9f1ea" /></Plaster>;

/** 2.4: Rizal speaks, and the dark figures around the table turn to him and take on color. */
export const GetOrganized: React.FC = () => {
  const {t, dur} = useShot();
  const lit = (at: number) => `hsl(20, 12%, ${16 + 84 * ramp(t, at, at + 0.5)}%)`;
  const turned = (at: number) => t > at + 0.2;
  return (
    <Scene glow="dusk" floor={<Planks color="#5f3b2c" dark="#3a2219" />} x={[-0.2, 0.15]} z={[4.2, 3.7]} back={<Cafe />}>
      <Cutout who={Rizal} view="front" position={[0, 0, -0.3]} pose={{armR: [20, 92], armL: [20, 92], head: 1.5 * Math.sin(t * 2), blink: blinks(t, 0.8)}} />
      <Table x={0} z={0.15} w={1.5} top={0.5} color="#7a4a30" />
      {([[Student1, -1.15, 0.1, dur * 0.2], [LopezJaena, -0.72, -0.35, dur * 0.32], [Student2, 0.75, -0.35, dur * 0.4], [Ventura, 1.2, 0.1, dur * 0.5]] as const).map(([who, x, z, at]) => (
        <Cutout key={who.name} who={who} view={turned(at) ? 'side' : 'back'} flip={x < 0} tone={lit(at)} position={[x, 0, z]} pose={idle(t, x)} />
      ))}
    </Scene>
  );
};

const FrontPage: React.FC<{id: string}> = ({id}) => (
  <Doc id={id} x={0} y={0} w={560} h={700} turn={-2}>
    <Text y={-236} size={74} weight={700}>La Solidaridad</Text><Line d="M-240 -306 H240 M-240 -196 H240" w={5} /><Text y={-158} size={28}>1889</Text>
    {[-232, -70, 92].map((x) => Array.from({length: 13}, (_, i) => <Line key={`${x}${i}`} d={`M${x} ${-116 + i * 33} h${140 - ((i * 37 + x) % 30)}`} w={4} color="rgba(50,32,24,0.55)" />))}
  </Doc>
);

/** 2.5: the two editors at the press. Rizal is on his own card: he wrote for the paper from abroad and was not in the room. */
export const Newspaper: React.FC = () => {
  const {t, dur} = useShot();
  const page = ramp(t, dur * 0.56, dur * 0.68);
  const card = ramp(t, dur * 0.4, dur * 0.48);
  return (
    <Scene floor={<Planks />} x={[-0.35, 0.1]} over={(
      <>
        <Tag x={330} y={150} at={0.6}>Marcelo H. del Pilar</Tag><Tag x={700} y={80} at={dur * 0.3}>Graciano López Jaena</Tag>
        <g transform={`translate(1170 ${450 + 800 * (1 - page)}) scale(0.95)`}><FrontPage id="front" /></g>
        <g transform={`translate(1660 ${450 - 900 * (1 - card)})`}><Doc id="writer" x={0} y={0} w={380} h={560} turn={3}><clipPath id="wr"><path d="M-165 -255 H165 V160 H-165 Z" /></clipPath><path d="M-165 -255 H165 V160 H-165 Z" fill="#b9a27a" /><g clipPath="url(#wr)"><g transform="translate(0 -225) scale(0.62)"><Figure who={Rizal} view="front" pose={{...idle(t), blink: blinks(t, 5, 7.5)}} /></g></g><path d="M-165 -255 H165 V160 H-165 Z" fill="none" stroke="#17100e" strokeWidth={6} /><Text y={212} size={42} weight={700}>José Rizal</Text><Text y={254} size={32}>writer</Text></Doc></g>
      </>
    )} back={<Plaster color="#b39a72"><Win x={-1250} /><g transform="translate(-160 -640)">{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${i * 190} 0)`}><Line d="M0 -130 V0" w={5} /><Part id={`sheet${i}`} d="M-74 0 H74 V210 H-74 Z" fill="#efe3c4" ink={7} shade={0.15} /><Line d="M-50 44 H50 M-50 80 H50 M-50 112 H50 M-50 144 H30" w={5} /></g>)}<Line d="M-160 -130 H1000" w={9} /></g></Plaster>}>
      <Cutout who={DelPilar} view="front" position={[-1.4, 0, -0.1]} pose={{...idle(t), armL: [4, 18], blink: blinks(t, 1.6, 5)}} />
      <Cutout who={LopezJaena} view="front" position={[-0.62, 0, -0.1]} pose={{...idle(t, 0.5), armR: [12 + 34 * ramp(t, dur * 0.3, dur * 0.4), 40], blink: blinks(t, 2.5, 6)}} />
      <Table x={-0.9} z={0.45} w={1.7} top={0.44} />
      {[-1.4, -0.95, -0.5].map((x, i) => <Box key={x} at={[x, 0.45 + 0.02 * (i + 1), 0.45]} size={[0.36, 0.04 * (i + 1), 0.26]} color="#efe3c4" />)}
    </Scene>
  );
};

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
    <Stage on="desk" zoom={[1, 1.04]}>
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
