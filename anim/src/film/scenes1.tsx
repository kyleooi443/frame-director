import {Figure} from '../characters/Figure';
import {Book, Hoe, Sheet, Suitcase} from '../characters/held';
import {INK, Line, Part} from '../characters/ink';
import {blinks, idle, SIT, talk, walk} from '../characters/motions';
import {Paciano} from '../characters/Paciano';
import {Burgos, DelPilar, Farmer, Gomez, Guard, LopezJaena, Student1, Student2, Ventura, Zamora} from '../characters/People';
import {Pepe} from '../characters/Pepe';
import {Rizal, YoungRizal} from '../characters/Rizal';
import {Teodora} from '../characters/Teodora';
import {Cutout, Drawing, Photo} from '../look/Drawing';
import {Glow, Lit, Sunbeam} from '../look/light';
import {Boards, Books, Box, Cane, Chair, Cobbles, Flat, Frame, Ground, Hills, Houses, Landscape, Near, Palm, Planks, Plaster, Rug, Scene, Sea, Shelf, Sky, Table, Tiles, Tree, Win} from '../look/Scene';
import {LAGUNA, LagunaMap, project, STOPS, TO_MADRID, WALK, WORLD, WorldMap, type P, type Projection} from './maps';
import {Doc, Pic, RED, ramp, Stage, Text, TYPED, useShot} from './parts';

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

// Opening ----------------------------------------------------------------------------------------------------------

/** O2 (stage 4 scene, storyboard only): the gangplank in Manila. */
export const Boarding: React.FC = () => (
  <Scene mood="dusk" far={2.6} unit={0.0036} x={[-0.3, 0.3]} lamps={[{at: [-2.6, 1.9, -1.6], color: '#ffc070', power: 1.1, reach: 4}]} floor={<Planks color="#97795a" />} back={(
    <>
      <Sky top="#d98f52" low="#fbe2a2" sun={[-900, -520]} /><Sea y={-300} sun={-900} />
      <Part id="hull" d="M-500 -20 L-560 -420 H1600 V-20 Z" fill="#33262a" light="#7b6468" ink={12} />
      <Line d="M-548 -350 H1600" w={16} color="#a12a22" />
      <Part id="house" d="M-260 -420 H1600 V-600 H-260 Z" fill="#efe3c4" light="#fffbe9" ink={10} />
      {Array.from({length: 8}, (_, i) => <circle key={i} cx={-160 + i * 150} cy={-510} r={34} fill="#4c5a60" stroke="#17100e" strokeWidth={11} />)}
      <Part id="funnel" d="M420 -600 L440 -960 H640 L660 -600 Z" fill="#a12a22" light="#d3655b" ink={12} /><Line d="M434 -880 H648" w={44} />
      <Line d="M-120 -600 V-1080 M1120 -600 V-1080" w={18} /><Line d="M-120 -1040 L420 -620 M-120 -1040 L-540 -420" w={6} />
      {Array.from({length: 11}, (_, i) => <g key={i}><path d={`M${-420 + i * 190} -330 V-60`} stroke="#1b1214" strokeWidth={5} opacity={0.6} /><path d={`M${-400 + i * 190} -290 h60 m30 60 h60 m-120 70 h60`} stroke="#8c767a" strokeWidth={5} opacity={0.5} /></g>)}
      {Array.from({length: 17}, (_, i) => <Line key={i} d={`M${-230 + i * 108} -600 v-58`} w={7} />)}<Line d="M-240 -656 H1600" w={8} color="#e7d4a8" />
      {[[140, -700], [840, -700]].map(([bx, by]) => <g key={bx} transform={`translate(${bx} ${by})`}><Part id={`boat${bx}`} d="M-110 0 H110 C100 44 70 60 50 62 H-60 C-84 56 -102 34 -110 0 Z" fill="#f1e6cc" light="#fffdf2" ink={9} /><Line d="M-80 0 V-60 H80 V0" w={9} /></g>)}
      <Part id="name" d="M-520 -400 H-260 V-344 H-520 Z" fill="#d9b457" light="#f7e7aa" ink={6} /><text x={-390} y={-358} textAnchor="middle" fontSize={40} fontWeight={700} fontFamily="Baskerville, serif" fill={INK}>SALVADORA</text>
    </>
  )}>
    <Cutout who={YoungRizal} view="side" flip position={[-0.5, 0, 0.1]} pose={{...walk(0.12), look: 'front', holdL: {item: <Suitcase />, hangs: true}}} />
    <Cutout who={Guard} view="side" position={[0.75, 0, 0]} pose={{armL: [52, 40], armR: [4, 8], holdL: {item: <g transform="translate(0 -60)"><Sheet /></g>, hangs: true}}} />
    <Box at={[1.62, 0.22, 0.1]} size={[0.5, 0.44, 0.5]} color="#a5733f" /><Box at={[1.75, 0.58, 0.05]} size={[0.38, 0.28, 0.36]} color="#8a5d38" />
    {[0, 1].map((i) => <group key={i} position={[-1.55 - i * 0.34, 0.24, -0.3 + i * 0.3]}><mesh><cylinderGeometry args={[0.17, 0.17, 0.48, 24]} /><Lit color="#8a5a38" grain={0.4} grainSize={[30, 3]} /></mesh>{[-0.14, 0.14].map((y) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.178, 0.178, 0.035, 24]} /><Lit color="#4a3f42" /></mesh>)}</group>)}
    <Near at={[-0.92, 0, 2.2]} box={[-260, -520, 520, 540]}><path d="M-220 20 V-340 M0 20 V-360 M220 20 V-340" stroke={INK} strokeWidth={50} /><path d="M-250 -260 C-120 -180 -60 -180 0 -280 C60 -180 140 -180 250 -260" fill="none" stroke="#5b4632" strokeWidth={34} /></Near>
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
      <Plaster plain color="#a8b09a" rail="#5d4231">
        <Part id="board" d="M-560 -960 H700 V-340 H-560 Z" fill="#2f4038" light="#5d7568" ink={14} />
        <g transform="translate(330 -900)" fill="none" stroke="#e9eadb" strokeWidth={9} strokeLinecap="round">
          <circle cx={0} cy={50} r={44} /><path d="M0 96 V330 M-74 130 H74 M-62 170 H62 M-54 208 H54 M-44 244 H44 M-50 330 H50 M-74 130 L-104 260 L-92 380 M74 130 L104 260 L92 380 M-34 330 L-46 470 L-40 540 M34 330 L46 470 L40 540" />
        </g>
        <text x={-120} y={-760} textAnchor="middle" fontSize={96} fontFamily="Baskerville, serif" fill="#e9eadb">Medicina</text>
        <text x={-120} y={-670} textAnchor="middle" fontSize={58} fontFamily="Baskerville, serif" fill="#c9d0bd">Madrid</text>
        {[0, 1, 2].map((i) => <Line key={i} d={`M-380 ${-590 + i * 66} h${470 - i * 90}`} w={7} color="rgba(233,234,219,0.5)" />)}
        <Shelf x={900} w={480} rows={3} />
      </Plaster>
    )}>
      <Drawing box={[-1100, -1060, 2200, 1070]} unit={0.0026} position={[-0.15, 0, -1.3]}>
        <g opacity={0.86 * army}>
          {[-960, -520, -80, 360, 800].map((p, i) => (
            <g key={p} transform={`translate(${p} 0)`} fill="#140d14">
              <path d={`M-150 0 V-380 C-150 -470 -90 -500 -62 -520 C-118 -560 -126 -640 -96 -700 V-790 H96 V-700 C126 -640 118 -560 62 -520 C90 -500 150 -470 150 -380 V0 Z`} /><path d={`M112 -330 L${134 + (i % 2) * 8} -1010 L154 -1010 L150 -330 Z`} />
            </g>
          ))}
        </g>
      </Drawing>
      <Table x={1.2} z={-0.45} w={1.25} top={0.62} />
      <Books x={0.95} y={0.64} z={-0.45} n={4} />
      <Flat still at={[1.5, 0.64, -0.4]} box={[-120, -330, 240, 340]}><Part id="stand" d="M-60 0 H60 V-18 H-60 Z" fill="#5f3b25" ink={7} /><path d="M0 -18 V-60" stroke={INK} strokeWidth={12} /><Part id="skull" d="M-74 -170 C-82 -270 82 -270 78 -168 C78 -130 60 -120 54 -104 V-66 H-34 V-100 C-60 -110 -72 -130 -74 -170 Z" fill="#efe6cf" light="#fffdf2" ink={9} /><path d="M-46 -176 a20 22 0 1 0 40 0 a20 22 0 1 0 -40 0 Z M18 -176 a20 22 0 1 0 40 0 a20 22 0 1 0 -40 0 Z M2 -140 l8 -18 l8 18 Z" fill={INK} /><path d="M-20 -66 v-22 M0 -66 v-22 M20 -66 v-22 M40 -66 v-22" stroke={INK} strokeWidth={5} /></Flat>
      <Chair x={-1.35} z={-0.75} seat={0.4} />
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
    <Scene far={3} unit={0.0042} floor={<Ground />} x={[-0.5, 0.4]} lamps={[{at: [2.6, 3.4, -1.6], color: '#ffe2a0', power: 0.75, reach: 7}]} over={(
      <g opacity={show} transform={`translate(1450 ${320 - 60 * (1 - show)}) rotate(2) scale(0.28)`}><LagunaMap estate /></g>
    )} back={<Sky sun={[820, -820]}><Hills /><Tree x={-1180} h={420} /><Tree x={1230} h={380} /><g transform="translate(0 -20) scale(1 0.62)"><Cane n={44} /></g></Sky>}>
      <Flat still at={[0, 0, -1.2]} box={[-1560, -760, 3120, 770]} unit={0.0024} order={0}><Cane n={30} seed={3} h={420} /></Flat>
      <Near at={[-1.0, 0, 2.2]} box={[-300, -900, 600, 920]} blur={11}>{[-160, 0, 150].map((k, i) => <g key={k} transform={`translate(${k} 20)`}><path d={`M0 0 V${-640 - i * 60}`} stroke="#7d9044" strokeWidth={40} /><path d={`M0 ${-460 - i * 40} C80 -700 200 -720 300 -600 C200 -640 100 -560 0 ${-400 - i * 40} Z M0 ${-560 - i * 40} C-80 -800 -200 -780 -280 -660 C-180 -700 -90 -640 0 ${-480 - i * 40} Z`} fill="#6b8138" /></g>)}</Near>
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
    <Scene far={2.4} unit={0.0034} floor={<Ground />} x={[0.3, -0.2]} lamps={[{at: [2.8, 2.6, -1.2], color: '#ffdc98', power: 0.8, reach: 6}]} over={<Tag x={560} y={130}>Teodora Alonso, 1871</Tag>} back={(
      <Sky sun={[1120, -760]}>
        <Hills /><Palm x={-1250} /><Palm x={1180} h={480} />
        <Part id="base" d="M-900 0 V-330 H420 V0 Z" fill="#b5a486" light="#e2d5b6" ink={11} /><Part id="upper" d="M-940 -330 V-700 H460 V-330 Z" fill="#8d6246" light="#bd8d63" ink={11} />
        <Part id="roof" d="M-1010 -690 L-780 -940 H300 L530 -690 Z" fill="#8a7444" light="#c7ab6c" ink={11} />
        {[-850, -560, -270, 20].map((x, i) => <Part key={x} id={`cap${i}`} d={`M${x} -640 h230 v230 h-230 Z`} fill="#f6dfa6" light="#fff6d8" ink={9} shade={0.18} />)}
        {Array.from({length: 40}, (_, i) => <path key={i} d={`M${-960 + i * 36} -700 l${-6 + (i % 3) * 5} -226`} stroke="#6b5a32" strokeWidth={6} opacity={0.55} />)}
        {Array.from({length: 7}, (_, r) => <path key={r} d={`M-890 ${-46 * r - 20} H410 ${Array.from({length: 9}, (_, k) => `M${-850 + k * 150 + (r % 2) * 70} ${-46 * r - 20} v-40`).join(' ')}`} stroke="#8a7a5c" strokeWidth={5} opacity={0.6} />)}
        {[-850, -560, -270, 20].map((x) => [1, 2, 3].map((g) => <path key={`${x}${g}`} d={`M${x + g * 58} -638 v226 M${x + 4} ${-638 + g * 57} h222`} stroke="#a9875a" strokeWidth={6} />))}
        {Array.from({length: 22}, (_, i) => <path key={i} d={`M${-930 + i * 62} -402 v66`} stroke="#4c2f20" strokeWidth={9} />)}<path d="M-940 -404 H460" stroke="#4c2f20" strokeWidth={14} />
        <path d="M-330 0 V-270 H-120 V0 Z" fill="#33211a" stroke="#17100e" strokeWidth={11} /><Part id="leaf" d="M-330 0 V-270 H-268 V0 Z" fill="#7a4f32" light="#b98a58" ink={8} />
        {[[-700, -70], [250, -60]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{[-50, -20, 10, 40].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0 C-22 -50 -14 -90 0 -116 C14 -90 22 -50 0 0 Z" fill="#5d7f46" stroke="#17100e" strokeWidth={6} />)}<Part id={`pot${x}`} d="M-42 -8 H42 L30 62 H-30 Z" fill="#b0603c" light="#e09a70" ink={8} /></g>)}
      </Sky>
    )}>
      <Flat still at={[0, 0, -0.45]} box={[-1500, -330, 3000, 340]} order={0}>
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

/** A flame never burns evenly. Returns a number around 1. */
export const flicker = (t: number, seed = 0) => 1 + 0.07 * Math.sin(t * 9 + seed) + 0.05 * Math.sin(t * 14.3 + seed * 2) + 0.03 * Math.sin(t * 23 + seed);

/** A candle in a brass holder, with its glow. Give the scene a lamp at the same place. */
export const Candle: React.FC<{at: [number, number, number]; t: number; h?: number; seed?: number; holder?: boolean; size?: number}> = ({at, t, h = 110, seed = 0, holder = true, size = 1.3}) => {
  const f = flicker(t, seed);
  return (
    <>
      <Flat at={at} box={[-90, -h - 110, 180, h + 120]} order={2} sharpness={2}>
        {holder ? <><Part id="dish" d="M-58 -10 C-30 4 30 4 58 -10 C50 -22 -50 -22 -58 -10 Z" fill="#b08a3e" light="#f2d88c" ink={6} /><Part id="cup" d="M-22 -14 H22 V-34 H-22 Z" fill="#b08a3e" light="#f2d88c" ink={6} /></> : null}
        <Part id="wax" d={`M-15 ${holder ? -32 : 0} V${-h} C-6 ${-h - 8} 8 ${-h - 6} 15 ${-h} V${holder ? -32 : 0} Z`} fill="#f4e6c4" light="#fffdf2" ink={6}><path d={`M8 ${-h} c4 20 -2 30 2 44 c4 6 8 2 8 -4 V${-h} Z`} fill="#fffaf0" /></Part>
        <path d={`M0 ${-h - 2} v-12`} stroke={INK} strokeWidth={5} />
        <g transform={`translate(0 ${-h - 10}) scale(${2 - f} ${f}) rotate(${5 * Math.sin(t * 5 + seed)})`}><path d="M0 2 C-24 -16 -14 -46 0 -74 C14 -46 24 -16 0 2 Z" fill="#ff9f3a" /><path d="M0 -2 C-13 -14 -8 -34 0 -52 C8 -34 13 -14 0 -2 Z" fill="#fff3b8" /></g>
      </Flat>
      <Glow at={[at[0], at[1] + (h + 42) * 0.0017, at[2] + 0.05]} size={size * f} color="#ffae4e" power={0.75} />
    </>
  );
};

/** 1.6: the three priests before an altar. Names one by one, then the candles go out. No execution. */
export const ThreePriests: React.FC = () => {
  const {t, dur} = useShot();
  const dark = ramp(t, dur * 0.86, dur * 0.98);
  return (
    <>
      <Scene mood="dusk" floor={<Tiles a="#b5a283" b="#6e5746" />} floorGrain={[0.12, 4, 4]} x={[-0.25, 0.25]} z={[4.4, 3.7]} lamps={[{at: [0, 1.5, -1], color: '#ffbe62', power: 1.25 * flicker(t) * (1 - 0.8 * dark), reach: 1.5}, {at: [-2.3, 2.1, -0.9], color: '#9fc4e8', power: 0.8, reach: 1.6}, {at: [2.3, 2.1, -0.9], color: '#9fc4e8', power: 0.8, reach: 1.6}]} over={(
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
          <Part id="cloth" d="M-580 -310 H580 V-236 C500 -206 440 -206 380 -236 C320 -206 260 -206 200 -236 C140 -206 60 -206 0 -236 C-60 -206 -140 -206 -200 -236 C-260 -206 -320 -206 -380 -236 C-440 -206 -500 -206 -580 -236 Z" fill="#fbf6e6" light="#ffffff" ink={8} /><path d="M-60 -150 H60 M0 -210 V-70" stroke="#d9b457" strokeWidth={14} />
          {[-900, -340, 340, 900].map((x) => <path key={x} d={`M${x - 250} -700 C${x - 220} -900 ${x - 120} -990 ${x} -1010 C${x + 120} -990 ${x + 220} -900 ${x + 250} -700`} fill="none" stroke="#5f4b3c" strokeWidth={18} opacity={0.5} />)}
          {[-1180, -620, 620, 1180].map((x) => <g key={x}><Part id={`cap${x}`} d={`M${x - 92} -760 H${x + 92} L${x + 70} -700 H${x - 70} Z`} fill="#c9b892" light="#f2e6c4" ink={9} /><path d={`M${x - 36} -690 V-60 M${x} -690 V-60 M${x + 36} -690 V-60`} stroke="#7d6b55" strokeWidth={7} opacity={0.6} /><Part id={`foot${x}`} d={`M${x - 90} 0 V-54 H${x + 90} V0 Z`} fill="#c9b892" light="#f2e6c4" ink={9} /></g>)}
          {[-900, 900].map((x) => <g key={x} transform={`translate(${x - 110} -900)`}><Part id={`glass${x}`} d="M0 520 V120 C0 20 60 -20 110 -40 C160 -20 220 20 220 120 V520 Z" fill="#6c8fa0" light="#cfe3dc" ink={12} /><Line d="M110 -30 V520 M0 180 H220 M0 350 H220" w={10} /></g>)}
        </>
      )}>
        {[-1.12, -0.72, 0.72, 1.12].map((x, i) => <Candle key={x} at={[x, 0.79, -1.36]} t={t} h={150} seed={i * 2} size={1.5 * (1 - dark) + 0.01} />)}
        <Rug x={0} z={-0.5} w={3.4} color="#7a2a2e" />
        <Cutout who={Gomez} view="front" position={[-0.82, 0, 0.1]} pose={{...idle(t), blink: blinks(t, 1.4, 5.5)}} />
        <Cutout who={Burgos} view="front" position={[0, 0, 0.35]} pose={{...idle(t, 0.3), armR: [-14, -78], holdR: {item: <Book color="#2b2523" />, hangs: true}, blink: blinks(t, 2.7, 7)}} />
        <Cutout who={Zamora} view="front" position={[0.82, 0, 0.1]} pose={{...idle(t, 0.6), blink: blinks(t, 3.8, 8)}} />
      </Scene>
      <div style={{position: 'absolute', inset: 0, background: '#070304', opacity: 0.88 * dark}} />
    </>
  );
};

/** The tops of palms outside a window. */
const Palmy: React.FC = () => <g transform="translate(120 560) scale(0.62)"><Palm x={0} h={620} /><Palm x={330} h={500} /></g>;

/** An open book lying on a table. */
export const OpenBook: React.FC<{x: number; y: number; z: number}> = ({x, y, z}) => (
  <Drawing still box={[-170, -110, 340, 220]} unit={0.0017} position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} sharpness={3}>
    <Part id="cover" d="M-162 -100 H162 V104 H-162 Z" fill="#6b2f28" ink={7} /><Part id="l" d="M-150 -92 C-100 -104 -40 -100 0 -86 V94 C-40 82 -100 80 -150 92 Z" fill="#f4ead0" light="#fffaf0" ink={5} /><Part id="r" d="M150 -92 C100 -104 40 -100 0 -86 V94 C40 82 100 80 150 92 Z" fill="#f4ead0" light="#fffaf0" ink={5} />
    {Array.from({length: 9}, (_, i) => <path key={i} d={`M-132 ${-66 + i * 16} H-18 M18 ${-66 + i * 16} H132`} stroke="#5b4636" strokeWidth={3} opacity={0.7} />)}
  </Drawing>
);

/** An oil lamp that hangs from the ceiling. */
export const HangingLamp: React.FC<{at: [number, number, number]}> = ({at}) => (
  <>
    <Flat still at={at} box={[-140, -560, 280, 620]} order={3}><path d="M0 -560 V-120" stroke={INK} strokeWidth={9} /><Part id="shade" d="M-40 -130 H40 L126 -40 H-126 Z" fill="#3f5a3a" light="#8fae7a" ink={9} /><Part id="bulb" d="M-50 -40 H50 C56 10 30 40 0 44 C-30 40 -56 10 -50 -40 Z" fill="#ffe7a8" light="#fffdf0" ink={7} shade={0.05} /></Flat>
    <Glow at={[at[0], at[1] - 0.02, at[2] + 0.04]} size={1.7} color="#ffc46b" power={0.9} />
  </>
);

/** 1.7: Burgos teaches Paciano. */
export const Mentor: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <Scene floor={<Planks />} x={[0.25, -0.25]} lamps={[{at: [0.1, 1.9, -1.1], color: '#ffdf9c', power: 0.95, reach: 2.2}]} over={<><Tag x={560} y={120}>Father José Burgos</Tag><Tag x={1400} y={120} at={dur * 0.6}>Paciano</Tag></>} back={<Plaster color="#a98c68"><Shelf x={-1290} w={760} rows={3} y={-900} /><Win x={-210} curtain="#7a3a34"><Palmy /></Win><Shelf x={530} w={760} rows={3} y={-900} /></Plaster>}>
      <Sunbeam x={0} lean={0.5} power={0.34} /><Rug x={0} z={-0.9} w={2.5} color="#3f5a56" />
      <Table x={0} z={-0.55} w={1.3} top={0.62} />
      <Books x={-0.38} y={0.64} z={-0.55} n={3} seed={2} /><OpenBook x={0.2} y={0.635} z={-0.5} />
      <Cutout who={Burgos} view="side" flip position={[-0.68, 0, 0.1]} pose={{...talk(t, ramp(t, 0.3, 0.9)), blink: blinks(t, 1.5, 4)}} />
      <Cutout who={Paciano} view="side" position={[0.62, 0, 0.1]} pose={{...idle(t), armL: [26, 72], holdL: {item: <Book color="#3f5a56" />, hangs: true}, blink: blinks(t, 2.4)}} />
    </Scene>
  );
};

/** 1.8 (stage 4 scene, storyboard only): Paciano sits Pepe down. */
export const BrothersTalk: React.FC = () => (
  <Scene mood="night" floor={<Planks />} lamps={[{at: [0, 0.92, -0.2], color: '#ffae55', power: 2.1, reach: 1.05}, {at: [0.1, 1.9, -1.2], color: '#7f9be0', power: 0.7, reach: 1.1}]} back={<Boards><Win x={-230} sky="#1d2750" light="#51609a" plant><circle cx={320} cy={110} r={70} fill="#f5ead2" opacity={0.2} /><circle cx={320} cy={110} r={44} fill="#f5ead2" />{[[60, 60], [130, 130], [90, 220], [220, 50], [380, 260]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={5} fill="#f5ead2" />)}</Win><Frame x={-1020} y={-770} w={300} h={220}><Landscape w={300} h={220} /></Frame><Frame x={700} y={-800} w={190} h={250}><path d="M95 30 V210 M50 86 H140" stroke="#6d4f1c" strokeWidth={20} /></Frame></Boards>}>
    <Table x={0} z={-0.55} w={0.9} top={0.6} />
    <Candle at={[0, 0.62, -0.45]} t={0} /><Books x={0.25} y={0.62} z={-0.55} n={2} seed={4} />
    <Chair x={-0.62} z={-0.14} /><Chair x={0.56} z={-0.14} seat={0.2} flip />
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
    <Scene far={2.6} unit={0.0034} floor={<Cobbles />} floorGrain={[0.2, 12, 12]} x={[-0.2, 0.2]} lamps={[{at: [-2.6, 3, -0.6], color: '#ffdca0', power: 0.75, reach: 5}]} over={<Tag x={960} y={110}>Madrid</Tag>} back={<Sky top="#8aa9b8"><Houses /></Sky>}>
      {[-1.75, 1.75].map((x) => <Flat still key={x} at={[x, 0, -0.7]} box={[-120, -1160, 240, 1170]}><path d="M0 0 V-960" stroke="#17100e" strokeWidth={34} /><Part id="lamp" d="M-58 -960 L-40 -1100 H40 L58 -960 Z" fill="#f6dfa6" light="#fff6d8" ink={11} /><Part id="top" d="M-54 -1096 L0 -1146 L54 -1096 Z" fill="#33262a" ink={9} /><Part id="foot" d="M-46 0 V-70 H46 V0 Z" fill="#33262a" ink={9} /></Flat>)}
      <Cutout who={Student1} view="side" position={[-0.75 - off, 0, 0]} pose={{...(off ? walk(off * 1.5) : idle(t)), blink: blinks(t, 1)}} />
      <Cutout who={Student2} view="side" flip position={[0.85 + off, 0, 0]} pose={{...(off ? walk(off * 1.5 + 0.4) : idle(t)), blink: blinks(t, 1.3)}} />
      <Cutout who={Ventura} view="back" position={[0.95, 0, -0.75]} pose={idle(t)} />
      <Cutout who={YoungRizal} view="front" position={[0.12, 0, 0.35]} pose={{...idle(t, 0.4), look: t < dur * 0.45 ? 'side' : 'front', blink: blinks(t, 2.4)}} />
    </Scene>
  );
};

/** The evening café of the Madrid scenes. */
const Cafe: React.FC = () => (
  <Plaster color="#a5694f" rail="#4c2f26">
    <Win x={-1230} y={-880} sky="#1d2750" light="#51609a" curtain="#5a2430" /><Win x={810} y={-880} sky="#1d2750" light="#51609a" curtain="#5a2430" />
    <Frame x={-440} y={-860} w={880} h={420}><rect width={880} height={420} fill="#5d6f70" /><path d="M0 420 L260 0 H420 L160 420 Z M330 420 L590 0 H640 L380 420 Z" fill="#c9dcd6" opacity={0.35} /><path d="M0 300 H880 V420 H0 Z" fill="#33262a" opacity={0.45} />{[90, 170, 250, 560, 640, 720, 800].map((x, i) => <path key={x} d={`M${x} 300 v${-60 - (i % 3) * 22} l10 -26 v-34 h16 v34 l10 26 v${60 + (i % 3) * 22} Z`} fill={['#3f5a3a', '#6b2f2a', '#8a6a35'][i % 3]} stroke={INK} strokeWidth={5} />)}</Frame>
    {[-560, 560].map((x) => <g key={x} transform={`translate(${x} -640)`}><Part id={`br${x}`} d="M-12 0 H12 V70 H-12 Z" fill="#b08a3e" light="#f2d88c" ink={6} /><Part id={`gl${x}`} d="M-36 -86 H36 L26 0 H-26 Z" fill="#ffe2a0" light="#fffbe0" ink={7} shade={0.1} /></g>)}
  </Plaster>
);

/** 2.4: Rizal speaks, and the dark figures around the table turn to him and take on color. */
export const GetOrganized: React.FC = () => {
  const {t, dur} = useShot();
  const lit = (at: number) => `hsl(20, 12%, ${16 + 84 * ramp(t, at, at + 0.5)}%)`;
  const turned = (at: number) => t > at + 0.2;
  return (
    <Scene mood="dusk" floor={<Planks color="#75493a" />} x={[-0.2, 0.15]} z={[4.2, 3.7]} lamps={[{at: [0, 2, -0.2], color: '#ffbf6e', power: 1.1, reach: 1.7}, {at: [-1.46, 1.75, -1.2], color: '#ffb45e', power: 0.9, reach: 0.9}, {at: [1.46, 1.75, -1.2], color: '#ffb45e', power: 0.9, reach: 0.9}]} back={<Cafe />}>
      {[-1.46, 1.46].map((g) => <Glow key={g} at={[g, 1.78, -1.4]} size={1.5} color="#ffb45e" power={0.8} />)}
      <HangingLamp at={[0, 2.06, -0.2]} /><Rug x={0} z={-0.95} w={3} color="#5a2430" />
      <Cutout who={Rizal} view="front" position={[0, 0, -0.3]} pose={{armR: [20, 92], armL: [20, 92], head: 1.5 * Math.sin(t * 2), blink: blinks(t, 0.8)}} />
      <Table x={0} z={0.15} w={1.5} top={0.5} color="#8a5538" />
      {[-0.5, 0.1, 0.52].map((g) => <Flat still key={g} at={[g, 0.5, 0.2]} box={[-50, -120, 100, 126]} order={3}><Part id="glass" d="M-26 -100 H26 L18 -44 C10 -34 6 -30 6 -10 H24 V0 H-24 V-10 H-6 C-6 -30 -10 -34 -18 -44 Z" fill="#b9c9c4" light="#ffffff" ink={5} /><path d="M-22 -78 H22 L17 -48 H-17 Z" fill="#7a2028" /></Flat>)}
      <mesh position={[-0.2, 0.505, 0.2]} rotation={[-Math.PI / 2, 0, 0.2]}><planeGeometry args={[0.3, 0.22]} /><Lit color="#efe3c4" /></mesh>
      {([[Student1, -1.15, 0.1, dur * 0.2], [LopezJaena, -0.72, -0.35, dur * 0.32], [Student2, 0.75, -0.35, dur * 0.4], [Ventura, 1.2, 0.1, dur * 0.5]] as const).map(([who, x, z, at]) => (
        <Cutout key={who.name} who={who} view={turned(at) ? 'side' : 'back'} flip={x < 0} tone={lit(at)} position={[x, 0, z]} pose={idle(t, x)} />
      ))}
    </Scene>
  );
};

/** The real first page of the paper (licenses.csv), printed on a sheet. */
export const FrontPage: React.FC<{id: string}> = ({id}) => (
  <Doc id={id} x={0} y={0} w={540} h={740} turn={-2}><Pic file="solidaridad.jpg" x={-254} y={-354} w={508} h={708} aged={false} blend="multiply" /></Doc>
);

/** 2.5: the two editors at the press. Rizal is on his own card: he wrote for the paper from abroad and was not in the room. */
export const Newspaper: React.FC = () => {
  const {t, dur} = useShot();
  const page = ramp(t, dur * 0.56, dur * 0.68);
  const card = ramp(t, dur * 0.4, dur * 0.48);
  return (
    <Scene floor={<Planks />} x={[-0.35, 0.1]} lamps={[{at: [-2.5, 1.9, -0.9], color: '#ffdf9c', power: 1, reach: 2.4}]} over={(
      <>
        <Tag x={330} y={150} at={0.6}>Marcelo H. del Pilar</Tag><Tag x={700} y={80} at={dur * 0.3}>Graciano López Jaena</Tag>
        <g transform={`translate(1170 ${450 + 800 * (1 - page)}) scale(0.95)`}><FrontPage id="front" /></g>
        <g transform={`translate(1660 ${450 - 900 * (1 - card)})`}><Doc id="writer" x={0} y={0} w={380} h={560} turn={3}><clipPath id="wr"><path d="M-165 -255 H165 V160 H-165 Z" /></clipPath><path d="M-165 -255 H165 V160 H-165 Z" fill="#b9a27a" /><g clipPath="url(#wr)"><g transform="translate(0 -225) scale(0.62)"><Figure who={Rizal} view="front" pose={{...idle(t), blink: blinks(t, 5, 7.5)}} /></g></g><path d="M-165 -255 H165 V160 H-165 Z" fill="none" stroke="#17100e" strokeWidth={6} /><Text y={212} size={42} weight={700}>José Rizal</Text><Text y={254} size={32}>writer</Text></Doc></g>
      </>
    )} back={<Plaster plain color="#b39a72"><Win x={-1250} plant /><g transform="translate(-160 -640)">{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${i * 190} 0)`}><Line d="M0 -130 V0" w={5} /><Part id={`sheet${i}`} d="M-74 0 H74 V210 H-74 Z" fill="#efe3c4" ink={7} shade={0.15} /><Line d="M-50 44 H50 M-50 80 H50 M-50 112 H50 M-50 144 H30" w={5} /></g>)}<Line d="M-160 -130 H1000" w={9} /></g></Plaster>}>
      <Cutout who={DelPilar} view="front" position={[-1.4, 0, -0.1]} pose={{...idle(t), armL: [4, 18], blink: blinks(t, 1.6, 5)}} />
      <Cutout who={LopezJaena} view="front" position={[-0.62, 0, -0.1]} pose={{...idle(t, 0.5), armR: [12 + 34 * ramp(t, dur * 0.3, dur * 0.4), 40], blink: blinks(t, 2.5, 6)}} />
      <Table x={-0.9} z={0.45} w={1.7} top={0.44} />
      <Sunbeam x={-2.3} lean={1.1} power={0.3} />
      {[-1.45, -0.95, -0.45].map((x, i) => <group key={x}><Box at={[x, 0.45 + 0.02 * (i + 1), 0.45]} size={[0.34, 0.04 * (i + 1), 0.3]} color="#efe3c4" grain={[0.3, 2, 160]} /><Photo file="solidaridad.jpg" w={0.22} h={0.29} position={[x, 0.463 + 0.04 * (i + 1), 0.45]} rotation={[-Math.PI / 2, 0, 0]} /></group>)}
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
