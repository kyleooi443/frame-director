import {Figure} from '../characters/Figure';
import {Book, Hoe, Pen, Pointer, Sheet, Wreath} from '../characters/held';
import {INK, Line, Part} from '../characters/ink';
import {blinks, idle, SIT, talk, walk, write} from '../characters/motions';
import {Alcalde, Bonifacio, Burgos, Despujol, Farmer, Friar, Gomez, Guard, Katipunero1, Katipunero2, Officer1, Officer2, Officer3, Official, Payo, Pupil, PupilGirl, Student2, Teacher, Terrero, Valenzuela, Ventura, Zamora} from '../characters/People';
import {Rizal} from '../characters/Rizal';
import {STUDENTS} from '../characters/Students';
import {Cutout, Photo} from '../look/Drawing';
import {Glow, Lit, Sunbeam} from '../look/light';
import {Boards, Books, Box, Chair, Cobbles, Flat, Frame, Ground, Hills, Landscape, Near, Palm, Planks, Plaster, Rug, Scene, Sea, Shelf, shift, Sky, Table, Tiles, Tree, Win} from '../look/Scene';
import {ISLANDS, IslandsMap, NOLI_ROUTE, STOPS, TO_BARCELONA_AND_BACK, TO_DAPITAN, WORLD, WorldMap} from './maps';
import {Doc, Illustration, Pic, RED, ramp, Scribble, Stage, Stamp, Text, TYPED, useShot, Written} from './parts';
import {Candle, flicker, HangingLamp, OpenBook, route, RouteLine, Ship, Tag} from './scenes1';

// Drawn scenes for Acts III, IV and V. Each one replaces a photo of the first plan.

/** A closed book on a table with its real cover (licenses.csv). */
const CoverBook: React.FC<{file: string; at: [number, number, number]; w?: number; h?: number; turn?: number; color?: string}> = ({file, at, w = 0.24, h = 0.35, turn = 0, color = '#7c5a34'}) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Box at={[0, 0.025, 0]} size={[w, 0.05, h]} color={color} grain={[0.1, 8, 8]} /><mesh position={[0.004, 0.025, 0.004]}><boxGeometry args={[w, 0.034, h]} /><Lit color="#efe2c2" grain={0.2} grainSize={[2, 120]} /></mesh>
    <Photo file={file} w={w} h={h} position={[0, 0.062, 0]} rotation={[-Math.PI / 2, 0, 0]} />
  </group>
);

/** A bookkeeper's inkwell with a pen. */
const Inkwell: React.FC<{at: [number, number, number]}> = ({at}) => (
  <Flat still at={at} box={[-60, -190, 150, 196]} order={2} sharpness={2}><path d="M14 -50 C40 -110 60 -150 84 -184 C82 -140 60 -90 24 -44 Z" fill="#f4ead0" stroke={INK} strokeWidth={6} /><Part id="well" d="M-40 0 V-30 C-40 -44 -24 -46 -18 -56 H18 C24 -46 40 -44 40 -30 V0 Z" fill="#33405f" light="#8fa3d4" ink={7} /></Flat>
);

// Act III ----------------------------------------------------------------------------------------------------------

/** 3.1: Rizal drops the petitions and starts a story instead. */
export const TurnsToFiction: React.FC = () => {
  const {t, dur} = useShot();
  const fall = ramp(t, dur * 0.28, dur * 0.42);
  const reach = ramp(t, dur * 0.5, dur * 0.65);
  return (
    <Scene floor={<Planks />} x={[-0.3, 0.2]} lamps={[{at: [0.1, 1.9, -1.1], color: '#ffe6b4', power: 0.95, reach: 2.2}]} back={<Plaster color="#a3a086"><Win x={-210} sky="#b9c2b4" light="#f0ead0" curtain="#4f6b58" /><Shelf x={620} w={520} rows={4} /><g transform="translate(-1130 -860)"><Part id="notice" d="M0 0 H360 V430 H0 Z" fill="#efe3c4" ink={9} shade={0.15} /><Scribble x={40} y={110} w={280} rows={7} gap={40} /><Line d="M40 56 H230" w={12} /></g></Plaster>}>
      <Sunbeam x={0} lean={0.7} power={0.28} /><Rug x={0.1} z={-0.85} w={2.8} color="#4a3a5c" />
      {[[-0.95, 0.35], [-0.62, 0.62], [-1.25, 0.7], [-0.35, 0.3]].map(([x, z], i) => (
        <Flat key={i} at={[x, 0, z]} box={[-70, -110, 140, 116]}><Part id="ball" d="M-52 -8 L-60 -58 L-22 -96 L30 -88 L58 -46 L40 -4 Z" fill="#efe3c4" ink={8} shade={0.3} /><Line d="M-30 -30 L-6 -66 L26 -40 M-6 -66 L14 -84" w={5} /></Flat>
      ))}
      <Flat at={[-0.72 - 0.1 * fall, 0.7 * (1 - fall), 0.2]} box={[-90, -210, 180, 216]}><g transform={`translate(0 -200) rotate(${-34 * fall} 0 100)`}><Sheet /></g></Flat>
      <Cutout who={Rizal} view="side" flip={reach > 0.1} position={[-0.35, 0, 0.05]} pose={{...idle(t), head: 6 - 4 * reach, armL: [24 + 22 * reach, 40 + 20 * reach], blink: blinks(t, 1.2, 4.4), holdL: reach > 0.4 ? {item: <Pen />} : undefined}} />
      <Table x={0.72} z={0.1} w={1.15} top={0.56} />
      <Box at={[0.5, 0.575, 0.1]} size={[0.34, 0.015, 0.26]} color="#f4ead0" /><Books x={1.08} y={0.56} z={0.05} n={3} seed={3} /><Inkwell at={[0.78, 0.56, 0.12]} />
    </Scene>
  );
};

/** 3.2 (stage 4 scene, storyboard only): writing the Noli in a cold Berlin room. */
export const BerlinNight: React.FC = () => (
  <Scene mood="night" floor={<Planks color="#7a5c4c" />} lamps={[{at: [0.5, 0.86, 0.35], color: '#ffae55', power: 2.1, reach: 1.0}, {at: [-1.9, 1.7, -1.1], color: '#8fb0f0', power: 1, reach: 1.1}]} back={(
    <Plaster color="#767c92" rail="#54403a"><Win x={-1000} w={480} h={560} sky="#26304f" light="#5a6a96" curtain="#3d3350"><path d="M0 560 V430 L70 380 L140 430 V470 H200 V330 L250 280 L300 330 V450 H360 V390 L420 340 L480 390 V560 Z" fill="#1c2440" stroke={INK} strokeWidth={7} />{[[90, 450], [240, 370], [405, 430]].map(([a, b]) => <rect key={a} x={a} y={b} width={22} height={30} fill="#f3c468" />)}{Array.from({length: 40}, (_, i) => <circle key={i} cx={(i * 83) % 480} cy={(i * 149) % 560} r={5 + (i % 4) * 2} fill="#eef2f6" opacity={0.85} />)}</Win>
      <Part id="stove" d="M760 -20 V-560 H1060 V-20 Z" fill="#37393f" light="#70747e" ink={12} /><Part id="pipe" d="M870 -560 V-1100 H950 V-560 Z" fill="#37393f" light="#70747e" ink={12} /><path d="M830 -300 h160 v130 h-160 Z" fill="#1a1113" stroke={INK} strokeWidth={10} /><path d="M760 -440 H1060 M800 -120 H1020" stroke="#70747e" strokeWidth={9} />
      <Frame x={130} y={-800} w={300} h={210}><Landscape w={300} h={210} /></Frame>
    </Plaster>
  )}>
    <Chair x={-0.5} z={-0.17} />
    <Cutout who={Rizal} view="side" flip position={[-0.5, 0, 0]} pose={{...write(0.8), ...SIT, holdL: {item: <Pen />}}} />
    <Table x={0.42} z={0.2} w={1.3} top={0.5} />
    <Box at={[0.1, 0.51, 0.2]} size={[0.4, 0.015, 0.28]} color="#f4ead0" />{[0, 1, 2].map((i) => <Box key={i} at={[0.95 - i * 0.02, 0.52 + i * 0.03, 0.12]} size={[0.3, 0.025, 0.24]} color="#efe3c4" />)}
    <Candle at={[0.5, 0.52, 0.2]} t={0} h={90} /><Inkwell at={[0.3, 0.52, 0.1]} /><Books x={1.35} y={0} z={-0.1} n={5} seed={6} />
    <Flat at={[0.72, 0.52, 0.34]} box={[-100, -70, 200, 76]} order={3}><Part id="plate" d="M-86 -8 C-50 4 50 4 86 -8 C70 -20 -70 -20 -86 -8 Z" fill="#d8d3c4" ink={6} /><Part id="bread" d="M-36 -16 C-44 -50 40 -54 42 -16 Z" fill="#b98a4c" light="#e0bb7c" ink={6} /></Flat>
  </Scene>
);

/** 3.4: the book travels as ordinary cargo. */
export const Cargo: React.FC = () => {
  const {t, dur} = useShot();
  const r = route(WORLD, NOLI_ROUTE, ramp(t, 0.2, dur * 0.85));
  return (
    <Stage on="desk" zoom={[1, 1.05]} focus={[1100, 520]}>
      <g transform="translate(960 540) scale(0.64)">
        <WorldMap places={[STOPS.berlin, STOPS.hongkong, STOPS.manila]} />
        <RouteLine d={r.d} /><Ship at={r.end} toLeft={r.toLeft} size={0.8} />
      </g>
      <g transform="translate(330 800)" opacity={ramp(t, 0.2, 0.6)}>
        <Part id="crate" d="M-170 -150 H170 V110 H-170 Z" fill="#a97b4c" light="#d6ad78" ink={10} /><Line d="M-170 -92 H170 M-170 52 H170 M-120 -150 V110 M120 -150 V110" w={7} /><Text y={2} size={48} font={TYPED} weight={700}>CARGO</Text>
      </g>
    </Stage>
  );
};

/** 3.5: three types step out of the book. */
export const OutOfTheBook: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <Scene mood="dusk" floor={<Planks color="#8a5d44" />} x={[-0.15, 0.15]} z={[4.5, 4.1]} lamps={[{at: [0, 1.5, -0.9], color: '#ffd890', power: 1.15, reach: 1.5}]} over={<Tag x={960} y={90}>Noli Me Tángere, 1887</Tag>} back={(
      <>
        <path d="M-1500 -1100 H1500 V0 H-1500 Z" fill="#5b4038" /><path d="M-1500 -1100 H1500 V0 H-1500 Z" fill="url(#shade)" opacity={0.6} />
        <Part id="pages" d="M-820 -30 V-980 C-560 -1050 -200 -1040 0 -960 C200 -1040 560 -1050 820 -980 V-30 C560 -100 200 -90 0 -20 C-200 -90 -560 -100 -820 -30 Z" fill="#efe3c4" light="#fffaea" ink={16} />
        <Line d="M0 -960 V-20" w={12} />
        {[...Array(6)].map((_, i) => <path key={i} d={`M${-826 - i * 7} ${-20 + i * 3} V${-970 + i * 5} M${826 + i * 7} ${-20 + i * 3} V${-970 + i * 5}`} stroke={i % 2 ? '#cdb98c' : INK} strokeWidth={5} />)}
        <linearGradient id="gutter" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#5a3a1c" stopOpacity="0" /><stop offset="0.5" stopColor="#5a3a1c" stopOpacity="0.6" /><stop offset="1" stopColor="#5a3a1c" stopOpacity="0" /></linearGradient><path d="M-190 -1010 C-120 -1000 -60 -985 0 -960 C60 -985 120 -1000 190 -1010 V-74 C120 -68 60 -50 0 -20 C-60 -50 -120 -68 -190 -74 Z" fill="url(#gutter)" />
        {Array.from({length: 13}, (_, i) => <Line key={i} d={`M-700 ${-880 + i * 60} H${-110 - ((i * 71) % 150)}`} w={7} color="rgba(50,32,24,0.5)" />)}
        {Array.from({length: 13}, (_, i) => <Line key={i} d={`M110 ${-880 + i * 60} H${700 - ((i * 53) % 130)}`} w={7} color="rgba(50,32,24,0.5)" />)}
      </>
    )}>
      <group position={[-1.66, 0.02, -0.1]} rotation={[-0.16, 0.5, 0]}><Box at={[0, 0.36, 0]} size={[0.46, 0.72, 0.07]} color="#7c5a34" grain={[0.1, 8, 8]} /><Photo file="noli_cover.jpg" w={0.45} h={0.71} position={[0, 0.36, 0.047]} /></group>
      {([[Guard, -1.0, 0.36, 'Civil guard'], [Alcalde, 0, 0.55, 'Governor'], [Friar, 1.0, 0.75, 'Parish priest']] as const).map(([who, x, at]) => {
        const k = ramp(t, dur * at, dur * at + 1);
        const out = ramp(t, dur * at + 0.6, dur * at + 1.4);
        return k ? <Cutout key={who.name} who={who} view="front" tone={`hsl(20, 15%, ${6 + 94 * out}%)`} position={[x, 0, -1.2 + 1.35 * k]} pose={{...(k < 1 ? {legL: [4, 6], legR: [0, 0]} : idle(t, x)), armR: [12, 24], blink: blinks(t, 7.5 + x)}} /> : null;
      })}
    </Scene>
  );
};

/** 3.6: the governor-general questions Rizal, then the camera moves to the archbishop's desk. */
export const SummonedAndBanned: React.FC = () => {
  const {t, dur} = useShot();
  const pan = ramp(t, dur * 0.5, dur * 0.66);
  const hit = ramp(t, dur * 0.82, dur * 0.85);
  return (
    <Scene far={1.6} unit={0.0042} floor={<Tiles />} floorGrain={[0.1, 4, 4]} lamps={[{at: [-1.6 + 3.2 * pan, 2.1, 1.2], color: '#ffdca0', power: 0.6, reach: 2.6}, {at: [-4, 2, -1], color: '#ffdf9c', power: 0.9, reach: 1.6}]} x={[-1.75 + 3.6 * pan, -1.65 + 3.6 * pan]} aim={[-1.65 + 3.5 * pan, -1.6 + 3.5 * pan]} z={[4.1, 4]} over={(
      <>
        {pan === 0 ? <><Tag x={540} y={110}>Gov.-Gen. Emilio Terrero</Tag><Tag x={1440} y={110}>Malacañang</Tag></> : null}
        {pan === 1 ? <Tag x={960} y={100} at={dur * 0.66}>Archbishop Pedro Payo</Tag> : null}
        <Stamp at={dur * 0.84} x={1440} y={420} lines={['BANNED']} />
      </>
    )} back={(
      <>
        <Plaster color="#b98f5c" rail="#6b3f2c"><Win x={-1130} w={300} h={430} y={-860} curtain="#7a2a2e" /><Frame x={-330} y={-800} w={230} h={300}><rect width={230} height={300} fill="#4c3a30" /><path d="M115 50 C70 50 66 130 90 160 C40 180 24 240 20 300 H210 C206 240 190 180 140 160 C164 130 160 50 115 50 Z" fill="#2a1d1a" /></Frame><Part id="crest" d="M-620 -850 H-420 V-690 C-420 -620 -480 -580 -520 -560 C-560 -580 -620 -620 -620 -690 Z" fill={RED} light="#e0a860" ink={11} /><path d="M-520 -850 V-560 M-620 -720 H-420" stroke="#f0cf6a" strokeWidth={14} /></Plaster>
        <path d="M60 -1100 H1500 V0 H60 Z" fill="#8d7c6c" />{Array.from({length: 8}, (_, r) => <g key={r}><path d={`M60 ${-r * 130 - 20} H1500`} stroke="#54483e" strokeWidth={7} />{Array.from({length: 7}, (_, c) => <path key={c} d={`M${120 + c * 220 + (r % 2) * 110} ${-r * 130 - 20} v-130`} stroke="#54483e" strokeWidth={7} />)}</g>)}<rect x={60} y={-1100} width={1440} height={330} fill="#1a0f10" opacity={0.35} />
        <Part id="pillar" d="M20 -1100 H130 V0 H20 Z" fill="#4c2f26" light="#8a5d48" ink={12} /><g transform="translate(640 -860)"><Part id="cross" d="M-16 -60 H16 V10 H70 V42 H16 V180 H-16 V42 H-70 V10 H-16 Z" fill="#d9b457" light="#f7e7aa" ink={8} /></g><Shelf x={800} y={-820} w={420} rows={3} />
      </>
    )}>
      <Cutout who={Terrero} view="side" flip position={[-2.35, 0, 0]} pose={{...talk(t, 0.8), blink: blinks(t, 1.4)}} />
      <Cutout who={Rizal} view="side" position={[-1.05, 0, 0.1]} pose={{...idle(t), blink: blinks(t, 2.3)}} />
      <Rug x={-1.7} z={-0.8} w={2.6} color="#7a2a2e" /><Table x={-1.7} z={-0.5} w={1} top={0.6} color="#8a4a36" /><CoverBook file="noli_cover.jpg" at={[-1.78, 0.62, -0.42]} turn={0.15} /><Inkwell at={[-1.4, 0.62, -0.5]} />
      <Cutout who={Payo} view="front" position={[1.65, 0, -0.15]} pose={{armR: [18, 34 - 40 * hit], armL: [12, 24], head: 2, blink: blinks(t, 6.8)}} />
      <Table x={1.75} z={0.25} w={1.7} top={0.6} closed color="#8a4a36" />
      <CoverBook file="noli_cover.jpg" at={[1.42, 0.62, 0.28]} turn={-0.12} /><Box at={[2.2, 0.635, 0.2]} size={[0.3, 0.03, 0.24]} color="#efe3c4" /><Candle at={[2.45, 0.62, 0.1]} t={t} h={120} size={0.9} />
    </Scene>
  );
};

/** El Filibusterismo as a bound book. The cover is drawn: the only free scan we found is a modern facsimile design, not the 1891 cover. */
const FiliBook: React.FC = () => (
  <g transform="rotate(2)">
    {[26, 18, 10].map((d) => <rect key={d} x={-215 + d * 1.4} y={-320 + d * 1.8} width={430} height={640} rx={6} fill="#12060a" opacity={0.16} />)}
    <Part id="pages" d="M-205 -312 H226 V330 H-205 Z" fill="#efe2c2" ink={7} /><path d="M219 -304 V322 M212 -308 V318" stroke="#a89468" strokeWidth={3} />
    <Part id="board" d="M-215 -320 H215 V320 H-215 Z" fill="#d3a95f" light="#f0d49a" ink={8}><Pic file="paper.jpg" x={-215} y={-320} w={430} h={640} aged={false} blend="multiply" /></Part>
    <g transform="translate(12 0)"><path d="M-160 -280 H180 V280 H-160 Z M-148 -268 H168 V268 H-148 Z" fill="none" stroke={INK} strokeWidth={4} />{[[-148, -268], [168, -268], [-148, 268], [168, 268]].map(([x, y]) => <path key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${x < 0 ? 1 : -1} ${y < 0 ? 1 : -1})`} d="M14 14 C44 12 60 26 56 52 C40 50 34 40 36 26 M14 14 C12 44 26 60 52 56" fill="none" stroke={INK} strokeWidth={5} />)}
      <Text x={10} y={-176} size={34}>J. Rizal</Text><Text x={10} y={-70} size={54} weight={700}>El</Text><Text x={10} y={-12} size={41} weight={700}>Filibusterismo</Text><path d="M-80 26 C-40 14 -20 38 10 26 C40 14 60 38 100 26" fill="none" stroke={INK} strokeWidth={5} /><Text x={10} y={222} size={36}>Gent, 1891</Text></g>
    <rect x={-215} y={-320} width={26} height={640} fill="#12060a" opacity={0.28} /><path d="M-186 -318 V318" stroke="#fff3cf" strokeWidth={3} opacity={0.5} />
  </g>
);

/** 3.7: Ventura's money reaches Rizal at the Ghent press. Ventura is on a card: the two are not shown meeting there. */
export const Ghent: React.FC = () => {
  const {t, dur} = useShot();
  const book = ramp(t, dur * 0.45, dur * 0.58);
  const press = 0.09 * Math.abs(Math.sin(t * 2.2));
  return (
    <Scene floor={<Planks color="#86705c" />} x={[-0.25, 0.2]} lamps={[{at: [-0.9, 2, -1], color: '#e8eedc', power: 0.9, reach: 2}, {at: [0.5, 1.95, -0.1], color: '#ffc070', power: 0.75, reach: 1.1}]} over={(
      <><Tag x={960} y={80}>Ghent, 1891</Tag>
        <g transform={`translate(290 ${440 - 900 * (1 - ramp(t, dur * 0.62, dur * 0.72))})`}><Doc id="ventura" x={0} y={0} w={380} h={560} turn={-3}><clipPath id="ve"><path d="M-165 -255 H165 V160 H-165 Z" /></clipPath><path d="M-165 -255 H165 V160 H-165 Z" fill="#9aa79c" /><g clipPath="url(#ve)"><g transform="translate(0 -225) scale(0.62)"><Figure who={Ventura} view="front" pose={{...idle(t), blink: blinks(t, dur * 0.9)}} /></g></g><path d="M-165 -255 H165 V160 H-165 Z" fill="none" stroke={INK} strokeWidth={6} /><Text y={212} size={42} weight={700}>Valentín Ventura</Text><Text y={254} size={32}>paid for the printing</Text></Doc></g><g transform={`translate(1590 ${460 + 760 * (1 - book)}) scale(0.95)`}><FiliBook /></g></>
    )} back={<Plaster plain color="#a39c88"><Win x={-620} w={520} h={520} sky="#b9c6c4" light="#e0e6da"><Part id="tower" d="M120 520 V180 L170 40 L220 180 V520 Z" fill="#6b5f5a" light="#a59890" ink={9} /><Part id="tower2" d="M300 520 V240 L360 90 L420 240 V520 Z" fill="#7a6c62" light="#b0a294" ink={9} /></Win><Shelf x={260} y={-900} w={420} rows={3} /><g transform="translate(-1330 -700)"><Line d="M-40 0 H560" w={14} />{[0, 180, 360].map((s) => <g key={s} transform={`translate(${s} 0)`}><Part id={`dry${s}`} d="M0 0 H140 V190 C100 200 40 180 0 196 Z" fill="#f4ead0" ink={7} /><Scribble x={18} y={40} w={104} rows={5} gap={28} /></g>)}</g></Plaster>}>
      <Sunbeam x={-0.95} lean={0.8} power={0.2} color="#e8eedc" /><HangingLamp at={[0.45, 2.05, -0.2]} /><Box at={[1.75, 0.15, -0.2]} size={[0.42, 0.3, 0.34]} color="#efe3c4" grain={[0.3, 2, 120]} />
      <group position={[0.95, 0, -0.75]}>
        {[-0.42, 0.42].map((x) => <Box key={x} at={[x, 0.75, 0]} size={[0.1, 1.5, 0.12]} color="#5f3b25" />)}<Box at={[0, 1.45, 0]} size={[0.98, 0.12, 0.16]} color="#6e452b" /><Box at={[0, 0.5, 0]} size={[0.86, 0.1, 0.5]} color="#8a5a38" />
        <Box at={[0, 0.82 - press, 0]} size={[0.7, 0.08, 0.44]} color="#3f4348" /><Box at={[0, 1.14 - press / 2, 0]} size={[0.09, 0.56 - press, 0.09]} color="#7d8086" />
      </group>
      <Cutout who={Rizal} view="side" flip position={[-0.2, 0, 0.1]} pose={{...idle(t), armL: [30 + 14 * ramp(t, 0.3, 1.1), 50], blink: blinks(t, 1.4, 4.6), holdL: {item: <Part id="purse" d="M-34 30 C-60 70 -52 116 0 118 C52 116 60 70 34 30 Z" fill="#a97b4c" light="#d6ad78" ink={7} />, hangs: true}}} />
    </Scene>
  );
};

/** 3.8: the dedication names the three priests, who stand behind the page. */
export const Dedication: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <>
      <Stage on="dark" zoom={[1, 1.07]} focus={[960, 470]}>
        {([[Gomez, 0], [Burgos, 1], [Zamora, 2]] as const).map(([who, i]) => <g key={who.name} opacity={ramp(t, dur * 0.55 + i * 0.5, dur * 0.55 + i * 0.5 + 0.5)} transform={`translate(${370 + i * 590} 70) scale(0.62)`}><Figure who={who} view="front" pose={idle(t, i / 3)} /></g>)}
        <Doc id="page" x={960} y={700} w={1500} h={520} turn={-0.8}>
          <Text y={-150} size={50}>To the memory of the priests</Text>
          {['Gomez', 'Burgos', 'Zamora'].map((n, i) => <g key={n} transform={`translate(${-470 + i * 470} 0)`}><Text y={0} size={104} weight={700}>{n}</Text><Line d={`M-165 34 H${-165 + 330 * ramp(t, dur * 0.6 + i * 0.5, dur * 0.6 + i * 0.5 + 0.5)}`} w={11} color={RED} /></g>)}
        </Doc>
      </Stage>
      <Illustration />
    </>
  );
};

// Act IV -----------------------------------------------------------------------------------------------------------

export const ShopIcon: React.FC = () => <><Part id="shop" d="M-100 110 V-30 H100 V110 Z" fill="#c9a878" light="#f0dcae" ink={8} /><Part id="awning" d="M-120 -30 L-96 -100 H96 L120 -30 Z" fill={RED} light="#d3655b" ink={8} /><path d="M-60 110 V20 H0 V110 Z M30 10 h50 v50 h-50 Z" fill="#4c2f26" stroke={INK} strokeWidth={7} /></>;
export const SchoolIcon: React.FC = () => <><Part id="school" d="M-110 110 V-20 H110 V110 Z" fill="#efe3c4" light="#fffbe9" ink={8} /><Part id="roof" d="M-130 -20 L0 -104 L130 -20 Z" fill="#3f6f8f" light="#8db4c9" ink={8} /><path d="M-22 110 V36 H22 V110 Z M-84 14 h40 v46 h-40 Z M44 14 h40 v46 h-40 Z" fill="#4c2f26" stroke={INK} strokeWidth={7} /></>;

/** 4.1: Rizal founds La Liga Filipina in a Manila house. */
export const LaLiga: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <Scene mood="dusk" floor={<Planks />} x={[-0.3, 0.3]} lamps={[{at: [0, 2, -0.5], color: '#ffc070', power: 1.25, reach: 1.7}, {at: [0, 1.2, -1.1], color: '#ff9f50', power: 0.4, reach: 1.2}]} over={(
      <>
        <Tag x={960} y={70}>La Liga Filipina, 1892</Tag>
        {[[0.62, 350, <ShopIcon key="s" />, 'Small businesses'], [0.8, 1570, <SchoolIcon key="c" />, 'Schools']].map(([at, x, icon, label]) => {
          const k = ramp(t, dur * (at as number), dur * (at as number) + 0.5);
          return k ? <g key={label as string} transform={`translate(${x} ${270 - 80 * (1 - k)})`} opacity={k}><Doc id={`c${x}`} x={0} y={0} w={380} h={360} turn={(x as number) < 900 ? -3 : 3}><g transform="translate(0 -40)">{icon}</g><Text y={142} size={42} weight={700}>{label as string}</Text></Doc></g> : null;
        })}
      </>
    )} back={<Boards color="#a5764f"><Win x={-1180} sky="#1d2750" light="#51609a" curtain="#6b2f3a" /><Win x={760} sky="#1d2750" light="#51609a" curtain="#6b2f3a" /><Frame x={-470} y={-800} w={230} h={170}><Landscape w={230} h={170} /></Frame></Boards>}>
      <HangingLamp at={[-0.62, 2.02, -0.5]} /><HangingLamp at={[0.62, 2.02, -0.5]} /><Rug x={0} z={-1} w={3.2} color="#3f5a56" />
      <Photo file="manila_1851.jpg" w={0.62} h={0.49} position={[0.86, 1.72, -1.47]} />
      <Table x={0.02} z={-0.95} w={1.5} top={0.6} /><group position={[0.46, 0.66, -0.72]} rotation={[-0.5, 0.1, 0]}><Photo file="liga.jpg" w={0.2} h={0.28} position={[0, 0.1, 0]} /></group>
      <Cutout who={Rizal} view="front" position={[0, 0, -0.4]} pose={{...idle(t), armL: [26 + 16 * Math.sin(t * 1.7), 70], armR: [-10, -70], holdR: {item: <Sheet />, hangs: true}, blink: blinks(t, 1.6, 4.9, 8.2)}} />
      {([[Katipunero2, -1.25, 0.2], [Student2, -0.72, 0.5], [Farmer, 0.72, 0.5], [Bonifacio, 1.25, 0.2]] as const).map(([who, x, z]) => <Cutout key={who.name} who={who} view="back" position={[x, 0, z]} pose={idle(t, x)} />)}
    </Scene>
  );
};

/** 4.2: the order from Despujol, then the route to Dapitan. */
export const Deported: React.FC = () => {
  const {t, dur} = useShot();
  const map = ramp(t, dur * 0.5, dur * 0.6);
  const r = route(ISLANDS, TO_DAPITAN, ramp(t, dur * 0.6, dur * 0.92));
  return (
    <>
      <Scene floor={<Tiles />} floorGrain={[0.1, 4, 4]} x={[-0.3, 0.1]} lamps={[{at: [0.1, 1.9, -1.1], color: '#ffdf9c', power: 0.95, reach: 2.2}]} over={<><Tag x={560} y={110} at={dur * 0.2}>Gov.-Gen. Eulogio Despujol</Tag><Tag x={1440} y={110}>July 1892</Tag></>} back={<Plaster color="#b98f5c" rail="#6b3f2c"><Win x={-230} curtain="#a5332c" plant /><Frame x={460} y={-840} w={260} h={330}><rect width={260} height={330} fill="#4c3a30" /><path d="M130 50 C80 50 76 140 102 174 C46 196 28 262 22 330 H238 C232 262 214 196 158 174 C184 140 180 50 130 50 Z" fill="#2a1d1a" /></Frame><Frame x={-1060} y={-800} w={420} h={290}><Landscape w={420} h={290} /></Frame></Plaster>}>
        <Sunbeam x={0.05} lean={0.6} power={0.28} /><Rug x={-0.1} z={-0.85} w={2.8} color="#7a2a2e" /><Chair x={1.75} z={-0.9} seat={0.4} flip color="#7a4a30" />
        <Cutout who={Despujol} view="side" flip position={[-0.85, 0, -0.05]} pose={{armL: [52, 30], armR: [6, 10], head: 1, blink: blinks(t, 1.5, 4.4), holdL: {item: <Sheet />, hangs: true}}} />
        <Cutout who={Rizal} view="side" position={[0.5, 0, 0.1]} pose={{...idle(t), blink: blinks(t, 2.1)}} /><Cutout who={Guard} view="side" position={[1.15, 0, 0]} pose={{...idle(t, 0.5), armL: [34, 34]}} />
        <Cutout who={Guard} view="front" position={[-1.65, 0, -0.6]} pose={idle(t, 0.2)} />
      </Scene>
      {map ? (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${100 * (1 - map)}%)`}}>
          <Stage on="desk"><g transform="translate(960 520) scale(0.62)"><IslandsMap /><RouteLine d={r.d} w={18} /><Ship at={r.end} toLeft={r.toLeft} size={0.9} /></g></Stage>
        </div>
      ) : null}
    </>
  );
};

/** 4.4 (stage 4 scene, storyboard only): the class in Dapitan. */
export const DapitanClass: React.FC = () => (
  <Scene far={2.4} unit={0.0034} floor={<Ground />} lamps={[{at: [-2.4, 3, 0.6], color: '#ffe2a0', power: 0.7, reach: 6}]} back={(
    <Sky sun={[-760, -880]}><g transform="translate(-380 -330) scale(0.7 0.45)"><Hills color="#6f9a86" /></g><Sea y={-400} sun={-760} /><Palm x={-1200} /><Palm x={1250} h={620} /><g transform="translate(460 0)"><Tree x={0} h={360} /></g>
      <Part id="hut" d="M620 -10 V-470 H1120 V-10 Z" fill="#a97b4c" light="#d6ad78" ink={11} /><Part id="roof" d="M540 -450 L760 -760 H980 L1200 -450 Z" fill="#8a7444" light="#c7ab6c" ink={11} />
      {Array.from({length: 26}, (_, i) => <path key={i} d={`M${600 + i * 22} -456 L${770 + i * 8} -756`} stroke="#5f4d28" strokeWidth={5} opacity={0.6} />)}{Array.from({length: 11}, (_, i) => <path key={i} d={`M${642 + i * 44} -440 V-14`} stroke="#6b4a2a" strokeWidth={7} opacity={0.6} />)}<path d="M790 -10 V-300 H950 V-10 Z" fill="#33211a" stroke={INK} strokeWidth={9} />
      <path d="M-380 -300 L-420 0 M260 -300 L300 0" stroke={INK} strokeWidth={34} /><path d="M-380 -300 L-420 0 M260 -300 L300 0" stroke="#8a5d38" strokeWidth={20} /><Part id="bframe" d="M-448 -828 H328 V-272 H-448 Z" fill="#8a5d38" light="#c0926a" ink={11} />
      <Part id="board" d="M-420 -800 H300 V-300 H-420 Z" fill="#2f4038" light="#5d7568" ink={9} /><path d="M-380 -340 h90 v-16 h-90 Z" fill="#fffbe9" /><path d="M-300 -420 C-140 -440 40 -400 220 -430 M-360 -380 C-200 -370 60 -390 180 -372" fill="none" stroke="#e9eadb" strokeWidth={22} opacity={0.08} /><text x={-60} y={-640} textAnchor="middle" fontSize={88} fontFamily="Baskerville, serif" fill="#e9eadb">Hello. Bonjour.</text><text x={-60} y={-520} textAnchor="middle" fontSize={88} fontFamily="Baskerville, serif" fill="#e9eadb">Guten Tag.</text>
    </Sky>
  )}>
    <Cutout who={Rizal} view="front" position={[1.12, 0, -0.35]} pose={{armL: [10, 20], armR: [88, 8], holdR: {item: <Pointer />}}} />
    <Cutout who={STUDENTS[0]} view="back" position={[-1.3, 0, 0.5]} pose={{armR: [100, 62]}} /><Cutout who={STUDENTS[1]} view="back" position={[-0.62, 0, 0.65]} /><Cutout who={STUDENTS[2]} view="back" position={[0.08, 0, 0.5]} />
  </Scene>
);

/** 4.5: Bonifacio and the Katipunan at dawn. No fighting is shown. */
export const Uprising: React.FC = () => {
  const {t} = useShot();
  const up = ramp(t, 0.6, 1.5);
  const wind = (p: number) => 16 * Math.sin(t * 3.4 + p);
  return (
    <Scene mood="dusk" far={2.8} unit={0.004} floor={<Ground color="#a67c52" grass="#6d7440" />} lamps={[{at: [0, 1.5, -2.2], color: '#ff9f55', power: 1.35, reach: 2.6}]} x={[-0.15, 0.15]} z={[4.9, 4.3]} over={<Tag x={400} y={110}>Andrés Bonifacio, 1896</Tag>} back={<Sky top="#7c3f3a" low="#f2b36a" sun={[0, -420]}><Hills color="#5b4548" /><Palm x={-1150} h={500} /><Palm x={1100} h={560} /></Sky>}>
      {[[Katipunero1, -1.75, -0.6], [Farmer, 1.7, -0.6], [Katipunero2, -1.0, -0.3], [Katipunero1, 1.0, -0.3]].map(([who, x, z], i) => {
        const w = who as typeof Farmer;
        return <Cutout key={i} who={w} view="front" position={[x as number, 0, z as number]} pose={{...idle(t, i / 4), [(x as number) < 0 ? 'armR' : 'armL']: [20 + 96 * up, 30]}} />;
      })}
      <Flat at={[-0.42, 0.52, -1.5]} box={[-60, -1130, 640, 1140]}>
        {[0, 500].map((p) => <Part key={p} id={`pole${p}`} d={`M${p - 12} 0 V-1110 H${p + 12} V0 Z`} fill="#8a5d38" light="#b98a58" ink={8} />)}
        <Part id="flag" d={`M12 -1090 C140 ${-1120 + wind(0)} 300 ${-1050 + wind(1)} 500 ${-1090 + wind(2)} V-790 C300 ${-750 + wind(1)} 140 ${-820 + wind(0)} 12 -790 Z`} fill={RED} light="#d3655b" ink={10} /><text x={250} y={-890 + wind(1) / 2} textAnchor="middle" fontSize={150} fontWeight={700} fontFamily="Baskerville, serif" fill="#fffbe9">KKK</text>
      </Flat>
      <Cutout who={Bonifacio} view="front" position={[0, 0, 0.3]} pose={{armR: [12 + 98 * up, 34], armL: [10, 14], blink: blinks(t, 1.2, 3)}} />
    </Scene>
  );
};

const RifleIcon: React.FC = () => <><Part id="stock" d="M-130 34 L-60 -10 L-20 6 L-104 74 Z" fill="#8a5d38" light="#c0926a" ink={7} /><Part id="barrel" d="M-60 -8 L120 -74 L126 -58 L-30 12 Z" fill="#5c6066" light="#a5aab0" ink={7} /></>;
const CoinIcon: React.FC = () => <>{[[-50, 30], [40, 34], [-4, -22]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={46} fill="#d9b457" stroke={INK} strokeWidth={8} /><circle cx={x} cy={y} r={30} fill="none" stroke="#8a6a24" strokeWidth={6} /></g>)}</>;

/** 4.6: Valenzuela asks, Rizal counts what is missing. */
export const Consulted: React.FC = () => {
  const {t, dur} = useShot();
  const items: [number, string, React.ReactNode][] = [[0.72, 'Weapons', <RifleIcon key="r" />], [0.8, 'Ships', <g key="s" transform="scale(0.8) translate(0 50)"><Ship at={[0, 0]} toLeft /></g>], [0.89, 'Funds', <CoinIcon key="c" />]];
  return (
    <Scene far={2.4} unit={0.0034} floor={<Ground />} x={[0.25, -0.2]} lamps={[{at: [-2.4, 2.8, -0.8], color: '#ffdf9c', power: 0.75, reach: 6}]} over={(
      <>
        <Tag x={430} y={110} at={dur * 0.12}>Pío Valenzuela</Tag><Tag x={1480} y={110} at={dur * 0.3}>Rizal, Dapitan</Tag>
        {items.map(([at, label, icon], i) => {
          const k = ramp(t, dur * at, dur * at + 0.35);
          return k ? <g key={label} transform={`translate(960 ${235 + i * 245}) scale(${0.5 + 0.3 * k})`} opacity={k}><Doc id={`w${i}`} x={0} y={0} w={310} h={270} turn={[-3, 1, 3][i]}><g transform="translate(0 -34)">{icon}</g><Text y={108} size={44} weight={700}>{label}</Text><Line d={`M-130 90 L${-130 + 260 * ramp(t, dur * at + 0.4, dur * at + 0.7)} ${90 - 180 * ramp(t, dur * at + 0.4, dur * at + 0.7)}`} w={16} color={RED} /></Doc></g> : null;
        })}
      </>
    )} back={<Sky sun={[-820, -820]}><Sea y={-420} sun={-820} /><Palm x={-1080} /><Palm x={1060} h={470} /><Part id="hut" d="M260 -20 V-480 H860 V-20 Z" fill="#a97b4c" light="#d6ad78" ink={11} /><Part id="roof" d="M170 -450 L420 -800 H700 L950 -450 Z" fill="#8a7444" light="#c7ab6c" ink={11} />{Array.from({length: 30}, (_, i) => <path key={i} d={`M${236 + i * 22} -456 L${430 + i * 9} -796`} stroke="#5f4d28" strokeWidth={5} opacity={0.6} />)}{Array.from({length: 13}, (_, i) => <path key={i} d={`M${284 + i * 46} -444 V-26`} stroke="#6b4a2a" strokeWidth={7} opacity={0.6} />)}<path d="M480 -20 V-340 H640 V-20 Z" fill="#33211a" stroke={INK} strokeWidth={10} /></Sky>}>
      <Cutout who={Valenzuela} view="side" flip position={[-0.85, 0, 0.1]} pose={{...talk(t, 1 - ramp(t, dur * 0.35, dur * 0.42)), blink: blinks(t, 1.3, 5.2, 9.4)}} />
      <Cutout who={Rizal} view="side" position={[0.85, 0, 0.1]} pose={{...talk(t, ramp(t, dur * 0.42, dur * 0.48)), head: t > dur * 0.5 ? 3 * Math.sin(t * 2.4) : 0, blink: blinks(t, 2.4, 6.6, 10.5)}} />
    </Scene>
  );
};

/** 4.7: west to Barcelona, back to Manila, and through the gate of Fort Santiago. */
export const BroughtBack: React.FC = () => {
  const {t, dur} = useShot();
  const cut = dur * 0.74;
  const r = route(WORLD, TO_BARCELONA_AND_BACK, ramp(t, dur * 0.2, cut - 0.3));
  const x = ramp(t, cut, dur) * 1.1;
  if (t < cut) {
    return (
      <Stage on="desk" zoom={[1, 1.05]} focus={[960, 500]}>
        <g transform="translate(960 540) scale(0.64)"><WorldMap places={[STOPS.manila, STOPS.suez, STOPS.barcelona]} /><RouteLine d={r.d} /><Ship at={r.end} toLeft={r.toLeft} size={0.8} /></g>
        <g opacity={ramp(t, dur * 0.3, dur * 0.36)}><Doc id="cuba" x={330} y={800} w={430} h={130} turn={-2}><Text y={20} size={52} weight={700}>Plan: Cuba</Text><Line d={`M-160 4 H${-160 + 320 * ramp(t, dur * 0.48, dur * 0.52)}`} w={12} color={RED} /></Doc></g>
      </Stage>
    );
  }
  return (
    <Scene mood="dusk" floor={<Cobbles color="#a39478" />} floorGrain={[0.2, 12, 12]} x={[-0.2, 0.2]} lamps={[{at: [-1.05, 1.75, -0.9], color: '#ff9f45', power: 1.5 * flicker(t), reach: 0.85}, {at: [1.05, 1.75, -0.9], color: '#ff9f45', power: 1.5 * flicker(t, 4), reach: 0.85}]} over={<Tag x={960} y={90} at={cut}>Fort Santiago, Manila</Tag>} back={(
      <>
        <path d="M-1500 -1100 H1500 V0 H-1500 Z" fill="#a5967c" />
        {Array.from({length: 130}, (_, i) => { const [c, q] = [i % 14, Math.floor(i / 14)]; return <rect key={i} x={-1480 + (c - 1) * 250 + (q % 2) * 125} y={-(q + 1) * 122} width={250} height={122} fill={shift('#a5967c', (((i * 37) % 11) / 11 - 0.5) * 0.4)} />; })}
        {Array.from({length: 9}, (_, r2) => <g key={r2}><Line d={`M-1500 ${-r2 * 122} H1500`} w={7} color="#6f624e" />{Array.from({length: 13}, (_, c) => <Line key={c} d={`M${-1480 + c * 250 + (r2 % 2) * 125} ${-r2 * 122} v-122`} w={7} color="#6f624e" />)}</g>)}
        <Part id="frame" d="M-520 0 V-860 H520 V0 Z" fill="#c9b892" light="#f0e2bb" ink={14} /><Part id="top" d="M-580 -850 C-300 -1090 300 -1090 580 -850 Z" fill="#c9b892" light="#f0e2bb" ink={14} />
        <path d="M-300 0 V-470 C-300 -680 -150 -760 0 -760 C150 -760 300 -680 300 -470 V0 Z" fill="#1a1012" stroke={INK} strokeWidth={14} />
        {[-240, -160, -80, 0, 80, 160, 240].map((g) => <Line key={g} d={`M${g} 0 V${-700 + Math.abs(g) * 0.5}`} w={12} color="#4a4144" />)}
        {[[-420, -300], [-700, -90], [460, -180], [900, -420]].map(([a, b]) => <path key={a} d={`M${a} ${b} C${a + 20} ${b - 40} ${a + 60} ${b - 30} ${a + 70} ${b - 70} M${a + 30} ${b - 30} l34 12`} fill="none" stroke="#6d7c48" strokeWidth={12} strokeLinecap="round" />)}
        <g transform="translate(0 -890)"><Part id="arms" d="M-80 -90 H80 V20 C80 70 30 100 0 112 C-30 100 -80 70 -80 20 Z" fill="#bba982" light="#f0e2bb" ink={10} /><path d="M0 -90 V108 M-80 0 H80" stroke={INK} strokeWidth={8} /></g>
      </>
    )}>
      {[-1.05, 1.05].map((g) => <Candle key={g} at={[g, 1.5, -1.25]} t={t} h={70} seed={g * 3} size={1.5} />)}
      <Cutout who={Guard} view="front" position={[-1.3, 0, -0.6]} pose={idle(t)} /><Cutout who={Guard} view="front" position={[1.3, 0, -0.6]} pose={idle(t, 0.5)} />
      <Cutout who={Rizal} view="back" position={[0, 0, 0.5 - x]} pose={{legL: [0, 12 * Math.max(0, Math.sin(t * 6))], legR: [0, 12 * Math.max(0, -Math.sin(t * 6))], armL: [4, 6], armR: [4, 6]}} />
    </Scene>
  );
};

/** 4.8: the military court. The question he may not ask is struck out. */
export const Court: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <Scene mood="dusk" floor={<Tiles a="#ad9474" b="#6b5040" />} floorGrain={[0.1, 4, 4]} x={[-0.3, 0.2]} z={[4.3, 3.8]} lamps={[{at: [-2.3, 1.8, -0.8], color: '#ffd48c', power: 1, reach: 1.8}, {at: [2.3, 1.8, -0.8], color: '#ffd48c', power: 0.9, reach: 1.6}]} over={(
      <g opacity={ramp(t, dur * 0.34, dur * 0.4)}><Doc id="q" x={1500} y={640} w={640} h={170} turn={2}><Text y={-14} size={42}>Question the witnesses</Text><Text y={46} size={36} font={TYPED} color={RED} weight={700}>NOT ALLOWED</Text><Line d={`M-250 -28 H${-250 + 500 * ramp(t, dur * 0.45, dur * 0.55)}`} w={10} color={RED} /></Doc></g>
    )} back={<Plaster color="#8a6a58" rail="#4c2f26"><Part id="crest" d="M-110 -960 H110 V-780 C110 -690 40 -640 0 -620 C-40 -640 -110 -690 -110 -780 Z" fill={RED} light="#e0a860" ink={11} /><path d="M0 -960 V-620 M-110 -810 H110" stroke="#f0cf6a" strokeWidth={14} /><Win x={-1180} h={440} curtain="#6b2430" /><Win x={780} h={440} curtain="#6b2430" /></Plaster>}>
      <Sunbeam x={-1.85} lean={1.2} power={0.24} />
      <Cutout who={Officer1} view="front" position={[0.05, 0.3, -0.75]} pose={{...talk(t, 0), armR: [8, 14], blink: blinks(t, 1.8, 5)}} /><Cutout who={Officer2} view="front" position={[0.85, 0.25, -0.75]} pose={{...idle(t, 0.3), blink: blinks(t, 3.2)}} /><Cutout who={Officer3} view="front" position={[-0.75, 0.25, -0.75]} pose={{...idle(t, 0.6), blink: blinks(t, 4.1)}} />
      <Table x={0.05} z={-0.35} w={2.5} top={0.84} closed color="#8a4a36" /><Box at={[0.05, 0.865, -0.35]} size={[0.3, 0.05, 0.4]} color="#efe3c4" grain={[0.3, 2, 160]} /><Books x={-0.85} y={0.86} z={-0.35} n={3} seed={5} /><Inkwell at={[0.55, 0.86, -0.3]} />
      <Cutout who={Rizal} view="side" flip position={[-1.15, 0, 0.35]} pose={{...idle(t), head: -2, blink: blinks(t, 2.6, 6)}} /><Cutout who={Guard} view="side" flip position={[-1.75, 0, 0.1]} pose={idle(t, 0.2)} />
    </Scene>
  );
};

// Act V ------------------------------------------------------------------------------------------------------------

/** 5.1: Rizal Day at a monument. The statue is our own simple one, not a copy of a real monument. */
export const RizalDay: React.FC = () => {
  const {t, dur} = useShot();
  const down = ramp(t, dur * 0.35, dur * 0.6);
  return (
    <Scene far={2.8} unit={0.004} floor={<Tiles a="#c9c1ae" b="#b0a58e" />} floorGrain={[0.1, 4, 4]} x={[-0.3, 0.2]} lamps={[{at: [2.4, 3.2, 0.4], color: '#fff0c8', power: 0.6, reach: 7}]} over={<Tag x={420} y={120}>December 30</Tag>} back={(
      <Sky top="#7fb0c9" low="#e9efdc" sun={[900, -860]}>
        <Part id="trees" d="M-1520 0 V-330 C-1340 -450 -1200 -360 -1080 -420 C-900 -520 -760 -380 -620 -400 C-380 -440 -200 -350 0 -390 C220 -440 420 -350 620 -410 C820 -470 1000 -370 1180 -430 C1320 -470 1440 -390 1520 -400 V0 Z" fill="#5d7f4c" light="#a2bf7c" ink={10} />{[-1300, -980, -420, 400, 1010, 1330].map((x, i) => <Tree key={x} x={x} h={330 + (i % 3) * 60} color={i % 2 ? '#4f7343' : '#62884c'} />)}
        {[-760, 760].map((x) => <g key={x}><Line d={`M${x} 0 V-690`} w={20} /><Line d={`M${x} -4 V-686`} w={9} color="#d8d8d2" /><g transform={`translate(${x + (x > 0 ? -338 : 8)} -680)`}><path d="M0 0 H330 V100 H0 Z" fill="#2c5aa0" stroke={INK} strokeWidth={9} /><path d="M0 100 H330 V200 H0 Z" fill="#b5302c" stroke={INK} strokeWidth={9} /><path d="M0 0 L170 100 L0 200 Z" fill="#fbf6e8" stroke={INK} strokeWidth={9} /><circle cx={56} cy={100} r={24} fill="#e8b93c" /></g></g>)}
      </Sky>
    )}>
      <Box at={[0.25, 0.1, -0.9]} size={[2.2, 0.2, 0.9]} color="#9d9480" /><Box at={[0.25, 0.46, -0.95]} size={[0.95, 0.54, 0.5]} color="#ddd5c2" /><Box at={[0.25, 1.1, -1.18]} size={[0.6, 2.0, 0.12]} color="#cfc7b4" />
      <Cutout who={{...Rizal, scale: 0.72}} view="front" tone="#a88c5e" position={[0.25, 0.75, -0.95]} pose={{armR: [-12, -74], holdR: {item: <Book />, hangs: true}}} />
      <Flat at={[0.25, 0.2, -0.4]} box={[-160, -300, 320, 310]} order={2}><g transform="translate(0 -214) scale(0.8)" opacity={1}><Wreath /></g></Flat>
      <Cutout who={Official} view="back" position={[-0.95 + 0.25 * down, 0, 0.15]} pose={{armR: [10, 10], armL: [10, 10], head: 4 * down}} /><Cutout who={Teacher} view="back" position={[1.05, 0, 0.3]} pose={idle(t, 0.5)} /><Cutout who={Pupil} view="back" position={[1.6, 0, 0.45]} pose={idle(t, 0.2)} />
    </Scene>
  );
};

/** 5.2: readers appear around Rizal, one after another. */
export const EducatedEnough: React.FC = () => {
  const {t, dur} = useShot();
  const read = (c?: string) => ({item: <Book color={c} />, hangs: true});
  return (
    <Scene floor={<Planks />} x={[-0.2, 0.2]} z={[4.4, 3.8]} lamps={[{at: [0, 2, -1], color: '#ffe0a0', power: 1.05, reach: 2}]} back={<Plaster color="#b39a72"><Shelf x={-1260} w={900} rows={4} /><Shelf x={360} w={900} rows={4} /><Win x={-210} curtain="#4f6b58" /></Plaster>}>
      <Sunbeam x={0} lean={0.5} power={0.28} /><Rug x={0} z={-0.8} w={3.2} color="#33405f" /><Books x={-1.75} y={0} z={-0.5} n={6} /><Books x={1.75} y={0} z={-0.5} n={4} seed={3} />
      <Cutout who={Rizal} view="front" position={[0, 0, 0.3]} pose={{armR: [-12, -78], armL: [4, 10], holdR: read('#33405f'), head: 1.4 * Math.sin(t * 0.9), blink: blinks(t, 1.7, 4.8, 8.8)}} />
      {([[Farmer, -0.72, -0.15, 0.42], [Teacher, 0.72, -0.15, 0.5], [Pupil, -1.35, 0.25, 0.58], [PupilGirl, 1.35, 0.25, 0.66]] as const).map(([who, x, z, at]) => {
        const k = ramp(t, dur * at, dur * at + 0.7);
        return k ? <Cutout key={who.name} who={who} view="front" tone={`hsl(24, 20%, ${8 + 92 * k}%)`} position={[x, 0, z]} pose={{armR: [-12, -78], armL: [6, 12], holdR: read(), head: 2 * Math.sin(t + x), blink: blinks(t, 9 + x)}} /> : null;
      })}
    </Scene>
  );
};

/** 5.3: the claim against the man at work. */
export const Indolence: React.FC = () => {
  const {t, dur} = useShot();
  const dig = Math.sin(t * 2.6);
  return (
    <Scene far={2.8} unit={0.004} floor={<Ground color="#a67c4c" />} x={[0.3, -0.2]} lamps={[{at: [-0.3, 3, -2], color: '#ffe2a0', power: 0.7, reach: 5}]} over={(
      <>
        <g opacity={ramp(t, dur * 0.48, dur * 0.54)}><Doc id="claim" x={430} y={95} w={520} h={120} turn={-2}><Text y={18} size={54} weight={700}>“They are lazy.”</Text><Line d={`M-220 2 H${-220 + 440 * ramp(t, dur * 0.85, dur * 0.92)}`} w={13} color={RED} /></Doc></g>
        <g opacity={ramp(t, 0.4, 0.9)}><Doc id="essay" x={1390} y={100} w={920} h={130} turn={1}><Text y={-4} size={48} weight={700}>The Indolence of the Filipinos</Text><Text y={42} size={34}>José Rizal, 1890</Text></Doc></g>
      </>
    )} back={<Sky sun={[-60, -840]}><Hills />{Array.from({length: 7}, (_, i) => <path key={i} d={`M-1500 ${-150 + i * 22} C-600 ${-166 + i * 24} 500 ${-136 + i * 22} 1500 ${-156 + i * 23}`} fill="none" stroke={i % 2 ? '#8a6a3a' : '#a9bf62'} strokeWidth={11} />)}<Tree x={1180} h={460} /><Palm x={-1250} h={560} /></Sky>}>
      <Cutout who={Farmer} view="side" position={[0.0, 0, -0.8]} pose={{armL: [44 + 14 * dig, 34], armR: [34 + 14 * dig, 40], legL: [12, 10], legR: [-12, 0], head: 8, holdL: {item: <Hoe />}}} />
      <Cutout who={Alcalde} view="side" flip position={[-1.3, 0, 0.05]} pose={{...idle(t), armL: [62 * ramp(t, dur * 0.45, dur * 0.52), 14], blink: blinks(t, 2.2, 6)}} /><Cutout who={Friar} view="side" flip position={[-1.85, 0, -0.25]} pose={{...idle(t, 0.4), armL: [30, 80]}} />
      <Cutout who={Rizal} view="side" position={[1.05, 0, 0.15]} pose={{...idle(t), armL: [40, 60], blink: blinks(t, 1.4, 5.1), holdL: {item: <g transform="translate(0 -70)"><Sheet /></g>, hangs: true}}} />
    </Scene>
  );
};

/** 5.5, first line: a crowded public classroom with few books. */
export const Classroom: React.FC = () => {
  const {t} = useShot();
  const kids = [Pupil, PupilGirl];
  return (
    <Scene far={2.2} unit={0.0032} floor={<Tiles a="#c9c2ae" b="#a89f8a" />} floorGrain={[0.1, 4, 4]} x={[-0.3, 0.3]} lamps={[{at: [-2.6, 2.2, -0.8], color: '#fff0c4', power: 0.75, reach: 3}]} back={<Plaster plain color="#b9c9b4" rail="#6f8f80"><Part id="bframe" d="M-646 -1006 H646 V-374 H-646 Z" fill="#8a5d38" light="#c0926a" ink={10} /><Part id="board" d="M-620 -980 H620 V-400 H-620 Z" fill="#2f5a48" light="#5d8f78" ink={14} /><text x={0} y={-720} textAnchor="middle" fontSize={110} fontFamily="Baskerville, serif" fill="#f1f5ea">Reading lesson</text><Line d="M-420 -620 H420 M-420 -540 H260" w={8} color="rgba(241,245,234,0.6)" /><Win x={-1300} w={360} /><Win x={920} w={360} /></Plaster>}>
      <Cutout who={Teacher} view="front" position={[1.3, 0, -1.2]} pose={{...idle(t), armL: [10, 20], armR: [70, 30], blink: blinks(t, 1.4)}} />
      {[0, 1, 2].flatMap((row) => Array.from({length: 6}, (_, i) => {
        const x = -1.85 + i * 0.68 + row * 0.16;
        const z = -0.75 + row * 0.62;
        return <Cutout key={`${row}${i}`} who={kids[(i + row) % 2]} view="back" position={[x, -0.2, z]} pose={idle(t, (i * 7 + row * 3) / 10)} />;
      }))}
      {[0, 1, 2].map((row) => <Table key={row} x={0} z={-1.02 + row * 0.62} w={4.3} top={0.42} d={0.2} color="#a97b4c" />)}
      {[0, 1, 2].map((row) => <Box key={row} at={[0, 0.1, -0.68 + row * 0.62]} size={[4.3, 0.2, 0.08]} color="#8a5d38" />)}
      <Box at={[-0.4, 0.45, -0.4]} size={[0.24, 0.05, 0.14]} color="#7c2f28" />
    </Scene>
  );
};
