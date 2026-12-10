import {Figure} from '../characters/Figure';
import {Book, Hoe, Pen, Pointer, Sheet, Wreath} from '../characters/held';
import {INK, Line} from '../characters/ink';
import {blinks, climb, idle, SIT, talk, write} from '../characters/motions';
import {Alcalde, Bonifacio, Burgos, Despujol, Farmer, Friar, Gomez, Guard, Katipunero1, Katipunero2, Officer1, Officer2, Officer3, Official, Payo, Pupil, PupilGirl, Student2, Teacher, Terrero, Valenzuela, Ventura, Zamora} from '../characters/People';
import {Rizal} from '../characters/Rizal';
import {STUDENTS} from '../characters/Students';
import {Cutout, Drawing, Photo} from '../look/Drawing';
import {ArmChair, Banner, Barrel, Bench, Blackboard, Bookcase, Books, Candle, Chair, Crate, flicker, Globe, Hills, Hut, Inkwell, paint, Palm, Paper, Picture, Rug, Table, Tree, Tufts} from '../look/props';
import {Ball, Block, Ground, Round, Sky, World, type V3} from '../look/World';
import {IslandsMap, ISLANDS, STOPS, TO_BARCELONA_AND_BACK, TO_DAPITAN, WORLD, WorldMap} from './maps';
import {Stage} from './desk';
import {Doc, Illustration, RED, ramp, Stamp, Text, TYPED, useShot} from './parts';
import {CoinIcon, FiliBook, RifleIcon, SchoolIcon, ShopIcon} from './icons';
import {Name, route, RouteLine, Ship, shipOnMap, Tag} from './papers';
import {BEACH_SUN, Country, COUNTRY_SUN, EVENING_SUN, Gate, GATE_BULBS, Harbor, NightView, Palace, PALACE_SUN, Plaza, PrintShop, Room, School, SCHOOL_SUN, Shore, SHOP_SUN, Study} from './sets';

// Solid scenes for Acts III, IV and V. In each one the camera travels from one place to another.

const PAGE = {item: <Sheet />, hangs: true};
const PEN = {item: <Pen />};

/** A closed book with its real cover (licenses.csv), lying flat. */
const CoverBook: React.FC<{at: V3; turn?: number; w?: number; h?: number}> = ({at, turn = 0, w = 0.26, h = 0.4}) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Block at={[0, 0.03, 0]} size={[w, 0.06, h]} color="#7c5a34" /><Block at={[0.006, 0.03, 0.006]} size={[w, 0.044, h]} of="plain" color="#e8dcba" ink={0} />
    <Photo file="noli_cover.jpg" w={w} h={h} position={[0, 0.063, 0]} rotation={[-Math.PI / 2, 0, 0]} />
  </group>
);

/** A ball of crumpled paper. */
const Crumple: React.FC<{at: V3; s?: number}> = ({at, s = 1}) => <mesh position={[at[0], at[1] + 0.055 * s, at[2]]} rotation={[at[0] * 5, at[2] * 7, 1]} scale={0.075 * s} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#e6d9b6" flatShading roughness={0.95} /></mesh>;

// Act III ----------------------------------------------------------------------------------------------------------

/** 3.1: he lets a petition fall among the crumpled ones, turns to the desk and picks up a pen. */
export const TurnsToFiction: React.FC = () => {
  const {t, dur} = useShot();
  const fall = ramp(t, dur * 0.22, dur * 0.36);
  const reach = ramp(t, dur * 0.46, dur * 0.62);
  return (
    <World
      path={[{p: [-2.0, 0.55, 2.5], look: [-0.9, 0.6, 0]}, {at: 0.4, p: [-0.9, 1.05, 2.9], look: [-0.35, 0.9, 0]}, {p: [1.1, 1.3, 2.7], look: [0.25, 0.95, 0]}]} focus={[-0.1, 0.9, 0.2]} lens={{haze: 0.06}}
      sun={{from: [2.4, 6, -8], to: [0.2, 0, 0], power: 1.4, area: 6}} sky={['#d8cfc0', '#7a5236', 0.46]} place="Madrid"
    >
      <Study wall={{of: 'wallpaper', color: '#8f9a78', second: '#7e8968'}} curtain="#46604e" power={1.1}>
        <Bookcase at={[2.4, 0, -2.55]} w={1.7} rows={5} /><Picture at={[-2.2, 1.75, -2.74]} w={0.8} h={0.56} file="manila_1851.jpg" /><Rug at={[0, 0, 0]} w={3.6} d={2.2} color="#4a3a5c" />
        <Table at={[0.85, 0, 0]} w={1.3} h={0.6} /><Paper at={[0.55, 0.603, 0.04]} rot={[-Math.PI / 2, 0, 0.15]} /><Books at={[1.25, 0.6, -0.05]} n={3} seed={3} /><Inkwell at={[0.82, 0.6, 0.1]} /><Chair at={[1.9, 0, -0.5]} turn={Math.PI - 0.6} />
      </Study>
      {([[-1.15, 0.45], [-0.75, 0.8], [-1.55, 0.95], [-0.55, 0.35], [-1.5, 0.2], [-0.95, 1.25]] as const).map(([x, z], i) => <Crumple key={i} at={[x, 0.01, z]} s={1 + (i % 3) * 0.2} />)}
      {fall < 1 ? <group position={[-0.78 - 0.12 * fall, 0.62 * (1 - fall) + 0.02, 0.35]} rotation={[-1.5 * fall, 0.5 * Math.sin(fall * 5), 0.5 * fall]}><Paper at={[0, 0, 0]} rot={[0, 0, 0]} w={0.22} h={0.3} /></group> : <Paper at={[-0.9, 0.02, 0.35]} rot={[-Math.PI / 2, 0, 0.5]} w={0.22} h={0.3} />}
      <Cutout who={Rizal} view="side" flip={reach > 0.1} position={[-0.3, 0, 0.1]} pose={{...idle(t), head: 6 - 4 * reach, armL: [24 + 22 * reach, 40 + 20 * reach], blink: blinks(t, 1.2, 4.4), holdL: reach > 0.4 ? PEN : undefined}} />
    </World>
  );
};

/** 3.2: a cold room in Berlin. He writes by candle, stops to cough, and writes on. */
export const BerlinNight: React.FC = () => {
  const {t, dur} = useShot();
  const cough = ramp(t, dur * 0.74, dur * 0.79) * (1 - ramp(t, dur * 0.9, dur * 0.95));
  const shake = cough * Math.sin(t * 26) * (Math.sin(t * 5) > 0 ? 1 : 0.2);
  const pen = write(t);
  return (
    <World
      path={[{at: 0, p: [-1.5, 1.5, 0.9], look: [-1.75, 1.6, -2.6]}, {at: 0.3, p: [-1.7, 1.45, 2.5], look: [-0.5, 1.05, -0.4]}, {at: 1, p: [0.75, 1.0, 2.15], look: [0.0, 0.85, 0]}]} focus={[-0.1, 0.9, 0.2]} lens={{blur: 0.018, vignette: 0.72}}
      bulbs={[{at: [0.5, 0.94, 0.28], color: '#ffab52', power: 1.45 * flicker(t), reach: 0.95, shadow: true}, {at: [-1.7, 1.75, -2.1], color: '#8fb0f0', power: 1.1, reach: 1.1}]} sky={['#6a78a8', '#4a3830', 0.26]} place="Berlin" year="1886" dust="#ffc87a"
    >
      <Study wall={{of: 'wallpaper', color: '#5c6684', second: '#525c7a'}} panel="#463028" floor="#5f3f2c" curtain="#3d3350" window={{x: -1.75, y: 0.95, w: 1.5, h: 1.45}} night={<NightView w={1.5} h={1.45} t={t} snow />}>
        <group position={[2.35, 0, -2.2]}><Block at={[0, 0.62, 0]} size={[0.85, 1.1, 0.6]} of="plain" color="#2b2d34" metal={0.4} rough={0.5} ink={0.008} /><Block at={[0, 1.2, 0]} size={[0.97, 0.07, 0.7]} of="plain" color="#2b2d34" metal={0.4} rough={0.5} />{[-1, 1].flatMap((a) => [-1, 1].map((b) => <Block key={`${a}${b}`} at={[a * 0.36, 0.04, b * 0.24]} size={[0.07, 0.08, 0.07]} color="#1d1f25" />))}<Block at={[0, 0.5, 0.31]} size={[0.5, 0.34, 0.03]} of="plain" color="#15161b" ink={0.008} /><Round at={[0, 2.1, -0.05]} r={0.1} h={1.8} color="#2b2d34" metal={0.4} rough={0.5} /></group>
        <Picture at={[0.4, 1.8, -2.74]} w={0.7} h={0.5} fill="#4f6150" /><Bookcase at={[0.4, 0, -2.6]} w={1.2} rows={2} seed={5} /><Books at={[1.5, 0, -0.3]} n={6} seed={6} />
      </Study>
      <Chair at={[-0.5, 0, -0.02]} seat={0.24} /><Table at={[0.45, 0, 0.1]} w={1.35} h={0.54} />
      <Paper at={[0.08, 0.543, 0.16]} rot={[-Math.PI / 2, 0, 0.1]} w={0.3} h={0.24} />{[0, 1, 2, 3].map((i) => <Paper key={i} at={[0.95 - i * 0.015, 0.545 + i * 0.008, 0.02]} rot={[-Math.PI / 2, 0, i * 0.12]} />)}
      <Candle at={[0.5, 0.54, 0.18]} t={t} h={0.28} /><Inkwell at={[0.33, 0.54, -0.04]} />
      <Round at={[0.76, 0.553, 0.3]} r={[0.12, 0.08]} h={0.02} color="#d8d3c4" rough={0.4} /><Ball at={[0.75, 0.585, 0.3]} r={0.05} squash={[1.2, 0.75, 0.8]} color="#b98a4c" />
      <Cutout who={Rizal} view="side" flip position={[-0.45, 0, 0.08]} pose={{...pen, ...SIT, ...(cough > 0.05 ? {armL: pen.armL} : {}), head: (pen.head ?? 9) + 9 * cough + 4 * shake, armR: [34 + 34 * cough, 50 + 62 * cough], blink: cough > 0.4 || blinks(t, 2.1, 4.3), holdL: PEN}} />
    </World>
  );
};

/** 3.4: copies of the novel in an opened crate, on the quay among ordinary cargo. */
export const Cargo: React.FC = () => {
  const {t} = useShot();
  return (
    <World path={[{p: [-2.4, 1.9, 4.2], look: [-0.2, 0.9, -0.6]}, {p: [0.25, 1.25, 2.35], look: [0, 0.35, 0.5]}]} focus={[0, 0.4, 0.6]} lens={{blur: 0.016}} sun={{from: [-6, 6, 5], to: [0, 0, 0], color: '#ffd29a', power: 1.2, area: 8}} sky={['#d8c8d0', '#8a6a50', 0.46]} place="Manila" year="1887" dust="#ffe0b0">
      <Harbor t={t} dusk plank={false} />
      <Crate at={[-1.5, 0, -0.5]} size={[0.95, 0.65, 0.7]} turn={0.15} /><Crate at={[-1.45, 0.65, -0.5]} size={[0.7, 0.45, 0.55]} turn={-0.1} seed={2} /><Crate at={[1.5, 0, -0.35]} size={[1, 0.6, 0.7]} turn={-0.2} seed={4} /><Barrel at={[0.35, 0, -0.9]} /><Barrel at={[-0.6, 0, -1]} /><Crate at={[2.3, 0, 0.7]} size={[0.7, 0.5, 0.6]} turn={0.3} seed={5} />
      <Crate at={[0, 0, 0.6]} size={[1.05, 0.46, 0.66]} open seed={7}>
        <Block at={[0, 0.14, 0]} size={[0.95, 0.2, 0.56]} of="thatch" color="#c9a85c" />
        {[-0.3, 0, 0.3].map((x, i) => <group key={x}><CoverBook at={[x, 0.24, 0]} turn={0.04 * (i - 1)} w={0.27} h={0.42} />{i !== 1 ? <CoverBook at={[x * 1.02, 0.302, 0.01]} turn={0.09 * (1 - i)} w={0.27} h={0.42} /> : null}</group>)}
      </Crate>
      <Cutout who={Guard} view="side" position={[2.6, 0, -0.9]} pose={idle(t)} />
    </World>
  );
};

export const pageOfText = (side: number) => paint(`text${side}`, 1400, 1900, (c) => {
  c.fillStyle = '#eadfbf'; c.fillRect(0, 0, 1400, 1900);
  c.fillStyle = 'rgba(52,34,24,0.62)'; c.textAlign = 'center';
  for (let i = 0; i < 26; i++) c.fillRect(170 + (i % 7 === 0 ? 60 : 0), 250 + i * 58, 1060 - ((i * 71 + side * 130) % 260) * (i % 5 === 4 ? 2 : 0.35), 17);
  const g = c.createLinearGradient(side < 0 ? 1400 : 0, 0, side < 0 ? 1000 : 400, 0); g.addColorStop(0, 'rgba(60,36,18,0.75)'); g.addColorStop(1, 'rgba(60,36,18,0)');
  c.fillStyle = g; c.fillRect(0, 0, 1400, 1900);
});

/** 3.5: three types rise out of the open book, as large as life on its pages. */
export const OutOfTheBook: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <World
      path={[{p: [-2.9, 2.5, 3.8], look: [-0.2, 0.35, -0.2]}, {at: 0.45, p: [-0.9, 1.55, 4.2], look: [0, 0.9, -0.3]}, {p: [0.7, 1.35, 3.9], look: [0.05, 0.95, -0.2]}]} focus={[0, 0.8, 0]} lens={{blur: 0.02}}
      bulbs={[{at: [-2.5, 2.75, -0.9], color: '#ffb35c', power: 1.75 * flicker(t), reach: 2.4, shadow: true}, {at: [2.6, 2.4, 2.4], color: '#ffd9a8', power: 0.5, reach: 2.6}, {at: [0.5, 2.2, -4.6], color: '#ff9a50', power: 0.9, reach: 2.2}]} sky={['#8a7a94', '#5a3a28', 0.36]} year="1887" dust="#ffc87a"
    >
      <Ground w={30} d={20} of="planks" color="#6a3f26" relief={5} /><Bookcase at={[0, -2.5, -7]} w={15} rows={4} color="#3a2116" seed={2} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Block at={[s * 1.16, 0.05, 0]} size={[2.28, 0.07, 3.1]} color="#6a2a20" />
          <group position={[s * 0.02, 0.1, 0]} rotation={[0, 0, s * 0.035]}>
            <Block at={[s * 1.06, 0.07, 0]} size={[2.1, 0.17, 2.9]} of="plain" color="#dccda4" /><mesh position={[s * 1.06, 0.158, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2.08, 2.86]} /><meshStandardMaterial map={pageOfText(s)} roughness={0.95} /></mesh>
          </group>
        </group>
      ))}
      <group position={[-2.75, 0, -1.1]} scale={7}><Candle at={[0, 0, 0]} t={t} h={0.3} /></group><group position={[2.9, 0, -0.9]} scale={8}><Inkwell at={[0, 0, 0]} /></group>
      <group position={[2.75, 0.02, 0.9]} rotation={[0, -0.35, 0]}><CoverBook at={[0, 0, 0]} w={1.25} h={1.95} /></group>
      {([[Guard, -1.15, 0.34], [Alcalde, 0.05, 0.55], [Friar, 1.2, 0.76]] as const).map(([who, x, at]) => {
        const k = ramp(t, dur * at - 0.5, dur * at + 0.5);
        const lit = ramp(t, dur * at + 0.1, dur * at + 0.8);
        return k ? <Cutout key={who.name} who={who} view="front" tone={`hsl(20, 15%, ${6 + 94 * lit}%)`} position={[x, 0.27 - 1.75 * (1 - k), -0.25]} pose={{...idle(t, x), armR: [12, 24], blink: blinks(t, 7.5 + x)}} /> : null;
      })}
    </World>
  );
};

/** 3.6: the governor-general questions Rizal. The camera then passes the wall to the archbishop's office, where the book is banned. */
export const SummonedAndBanned: React.FC = () => {
  const {t, dur} = useShot();
  const hit = ramp(t, dur * 0.82, dur * 0.85);
  const next = t > dur * 0.56;
  return (
    <World
      path={[{at: 0, p: [-6.0, 1.3, 3.1], look: [-4.6, 1.1, -0.3]}, {at: 0.46, p: [-3.5, 1.25, 3.0], look: [-4.2, 1.1, -0.3]}, {at: 0.68, p: [3.2, 1.35, 3.3], look: [4.1, 1.1, -0.4]}, {at: 1, p: [4.6, 1.25, 2.7], look: [4.3, 1.0, -0.4]}]} focus={next ? [4.3, 1, 0] : [-4.4, 1, 0.1]} lens={{haze: 0.05}}
      sun={{...PALACE_SUN, area: 10, power: 1.25}} bulbs={[{at: [5.15, 1.05, 0.15], color: '#ffb05a', power: 0.9 * flicker(t), reach: 0.8}]} sky={['#e0cfb0', '#8a5a3a', 0.46]} place={next ? 'Manila' : 'Malacañang, Manila'} year="1887"
      over={(on) => <>{t < dur * 0.44 ? <Name on={on} at={[-5.15, 0, 0.2]}>Gov.-Gen. Emilio Terrero</Name> : null}{next ? <Name on={on} at={[4.3, 0, -0.3]} from={dur * 0.66}>Archbishop Pedro Payo</Name> : null}<g transform={`translate(0 ${-700 * (1 - ramp(t, dur * 0.7, dur * 0.78))})`}><Doc id="order" x={1480} y={480} w={560} h={400} turn={3}><Text y={-110} size={56} weight={700}>Noli Me Tángere</Text><Line d="M-200 -70 H200" w={4} /></Doc></g><Stamp at={dur * 0.84} x={1480} y={520} lines={['BANNED']} /></>}
    >
      <group position={[-4.3, 0, 0]}>
        <Palace><Picture at={[0, 1.95, -2.94]} w={0.75} h={1} file="manila_1851.jpg" /><Rug at={[0, 0, 0.1]} w={4} d={2.4} /><Table at={[0.1, 0, -0.35]} w={1.2} h={0.62} color="#6b3424" /><CoverBook at={[0, 0.62, -0.28]} turn={0.15} /><Inkwell at={[0.45, 0.62, -0.35]} /><Chair at={[-1.9, 0, -0.9]} seat={0.36} turn={0.4} /></Palace>
        </group>
        <Cutout who={Terrero} view="side" flip position={[-5.15, 0, 0.2]} pose={{...talk(t, 0.8), blink: blinks(t, 1.4)}} /><Cutout who={Rizal} view="side" position={[-3.35, 0, 0.25]} pose={{...idle(t), armL: [6 + 28 * ramp(t, dur * 0.22, dur * 0.28), 10 + 50 * ramp(t, dur * 0.22, dur * 0.28)], blink: blinks(t, 2.3)}} />
      <group position={[4.3, 0, 0]}>
        <Room w={8} d={6} h={3.4} wall={{of: 'stone', color: '#a59880', relief: 3}} floor={{of: 'tiles', color: '#c8b898', second: '#7a4a38', rough: 0.4}} base="#33190f" ceiling="#4a3226" beams="#33190f" />
        <Block at={[0, 2.15, -2.93]} size={[0.1, 1.0, 0.07]} color="#b88a2c" metal={0.4} rough={0.4} /><Block at={[0, 2.32, -2.93]} size={[0.62, 0.1, 0.07]} color="#b88a2c" metal={0.4} rough={0.4} /><Bookcase at={[-2.3, 0, -2.75]} w={1.9} rows={5} seed={4} /><Bookcase at={[2.3, 0, -2.75]} w={1.9} rows={5} seed={8} /><Rug at={[0, 0, 0.1]} w={4} d={2.6} color="#4a2350" />
        <Table at={[0, 0, 0.3]} w={1.9} d={0.75} h={0.62} closed color="#6b3424" /><CoverBook at={[-0.3, 0.62, 0.36]} turn={-0.1} /><Paper at={[0.4, 0.625, 0.36]} /><Candle at={[0.82, 0.62, 0.15]} t={t} h={0.28} /><Books at={[-0.75, 0.62, 0.2]} n={3} seed={2} />
      </group>
      <Cutout who={Payo} view="front" position={[4.3, 0, -0.3]} pose={{armR: [18, 34 - 40 * hit], armL: [12, 24], head: 2 + 3 * hit, blink: blinks(t, 5.6)}} />
    </World>
  );
};

/** 3.7: the Ghent press. Ventura is on a card: the two are not shown meeting there. */
export const Ghent: React.FC = () => {
  const {t, dur} = useShot();
  const book = ramp(t, dur * 0.5, dur * 0.62);
  const pull = Math.max(0, Math.sin(t * 2.1));
  return (
    <World
      path={[{p: [1.9, 1.2, 3.2], look: [0.5, 1.05, -0.6]}, {p: [-1.0, 1.3, 3.1], look: [-0.15, 1.1, -0.7]}]} focus={[-0.4, 1, 0]} lens={{haze: 0.04}} sun={{...SHOP_SUN, color: '#e6ecf4'}} bulbs={[{at: [1.9, 2.2, 0.2], color: '#ffb765', power: 0.9, reach: 1.4}]} sky={['#b4bccc', '#6a4630', 0.42]} place="Ghent" year="1891"
      over={(
        <><g transform={`translate(330 ${560 - 1050 * (1 - ramp(t, dur * 0.7, dur * 0.8))})`}><Doc id="ventura" x={0} y={0} w={380} h={560} turn={-3}><clipPath id="ve"><path d="M-165 -255 H165 V160 H-165 Z" /></clipPath><path d="M-165 -255 H165 V160 H-165 Z" fill="#9aa79c" /><g clipPath="url(#ve)"><g transform="translate(0 -225) scale(0.62)"><Figure who={Ventura} view="front" pose={{...idle(t), blink: blinks(t, dur * 0.92)}} /></g></g><path d="M-165 -255 H165 V160 H-165 Z" fill="none" stroke={INK} strokeWidth={6} /><Text y={212} size={42} weight={700}>Valentín Ventura</Text><Text y={254} size={32}>paid for the printing</Text></Doc></g>
          <g transform={`translate(1590 ${560 + 900 * (1 - book)}) scale(0.95)`}><FiliBook /></g></>
      )}
    >
      <PrintShop t={t} down={pull} />
      <Cutout who={Rizal} view="side" flip position={[-0.95, 0, 0.1]} pose={{...idle(t), armL: [30 + 24 * ramp(t, dur * 0.2, dur * 0.35), 60], head: 5 * ramp(t, dur * 0.2, dur * 0.35), blink: blinks(t, 1.4, 4.6), holdL: {item: <g transform="translate(0 -60)"><Sheet /></g>, hangs: true}}} />
    </World>
  );
};

const dedication = () => paint('dedication', 2000, 1100, (c) => {
  c.fillStyle = '#eadfbf'; c.fillRect(0, 0, 2000, 1100);
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(120,84,44,${0.02 + 0.03 * ((i * 37) % 10) / 10})`; c.beginPath(); c.ellipse((i * 613) % 2000, (i * 367) % 1100, 60 + (i % 7) * 30, 30 + (i % 5) * 20, i, 0, 7); c.fill(); }
  c.fillStyle = '#2a1a12'; c.textAlign = 'center'; c.font = '84px Baskerville, serif'; c.fillText('To the memory of the priests', 1000, 320);
  c.font = '700 132px Baskerville, serif'; ['Gomez', 'Burgos', 'Zamora'].forEach((n, i) => c.fillText(n, 400 + i * 600, 660));
  c.fillRect(800, 860, 400, 6);
});

/** 3.8: the dedication page on his desk. The camera follows the three names, and the priests stand up behind the page. */
export const Dedication: React.FC = () => {
  const {t, dur} = useShot();
  const from = dur * 0.6;
  return (
    <>
      <World
        path={[{at: 0, p: [-1.6, 1.15, 1.9], look: [-0.3, 0.05, 0]}, {at: 0.5, p: [-0.55, 1.15, 1.75], look: [-0.2, 0.12, -0.1]}, {at: 1, p: [0.35, 1.0, 2.05], look: [0.1, 0.28, -0.3]}]} focus={[0, 0.1, 0]} lens={{blur: 0.02, vignette: 0.75}}
        bulbs={[{at: [1.2, 0.95, -0.35], color: '#ffac55', power: 1.7 * flicker(t), reach: 1.2, shadow: true}, {at: [-1.2, 1.3, 1.0], color: '#ffe0b4', power: 0.7, reach: 1.5}]} sky={['#7a7a98', '#4a3226', 0.36]} dust="#ffc87a"
      >
        <Ground w={10} d={8} of="planks" color="#5f3722" relief={4} />
        <group rotation={[0, 0.05, 0]}><Block at={[0, 0.02, 0]} size={[2.0, 0.035, 1.1]} of="plain" color="#d8c99e" /><mesh position={[0, 0.039, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2, 1.1]} /><meshStandardMaterial map={dedication()} roughness={0.95} /></mesh>
          {[0, 1, 2].map((i) => { const k = ramp(t, from + i * 0.42, from + i * 0.42 + 0.4); return k ? <Block key={i} at={[-0.6 + i * 0.6 - 0.21 * (1 - k), 0.043, 0.155]} size={[0.42 * k, 0.004, 0.02]} of="plain" color={RED} ink={0} /> : null; })}
        </group>
        {([[Gomez, 0], [Burgos, 1], [Zamora, 2]] as const).map(([who, i]) => { const k = ramp(t, from + i * 0.42, from + i * 0.42 + 0.7); return k ? <Cutout key={who.name} who={{...who, scale: 0.42 * (who.scale ?? 1)}} view="front" tone={`hsl(24, 12%, ${30 + 70 * k}%)`} position={[-0.62 + i * 0.6, 0.035 - 0.72 * (1 - k), -0.62]} pose={{...idle(t, i / 3), blink: blinks(t, from + 1.5 + i * 0.3)}} /> : null; })}
        <group position={[1.25, 0, -0.35]} scale={2}><Candle at={[0, 0, 0]} t={t} h={0.34} /></group><group position={[1.35, 0, 0.35]} scale={2}><Inkwell at={[0, 0, 0]} /></group><group position={[-1.5, 0, -0.5]} scale={2.2}><Books at={[0, 0, 0]} n={4} seed={3} /></group>
      </World>
      <Illustration />
    </>
  );
};

// Act IV -----------------------------------------------------------------------------------------------------------

/** 4.1: Rizal founds La Liga Filipina in a Manila house. */
export const LaLiga: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <World
      path={[{p: [-2.4, 1.75, 3.7], look: [-0.3, 0.95, -0.6]}, {at: 0.55, p: [-0.5, 1.45, 3.0], look: [0, 1.0, -0.8]}, {p: [0.4, 1.35, 2.5], look: [0.05, 1.05, -0.8]}]} focus={[0, 1, -0.5]} lens={{blur: 0.018}}
      bulbs={[{at: [-0.75, 2.0, 0.1], color: '#ffba66', power: 1.2, reach: 1.5, shadow: true}, {at: [0.9, 2.0, 0.1], color: '#ffba66', power: 1.0, reach: 1.5}, {at: [0, 1.5, -2.2], color: '#8fa8e8', power: 0.6, reach: 1.1}]} sky={['#a08a80', '#6a4028', 0.36]} place="Manila" year="1892" dust="#ffc87a"
      over={(
        <>
          <Tag x={960} y={150} at={dur * 0.28}>La Liga Filipina</Tag>
          {([[0.68, 350, <ShopIcon key="s" />, 'Small businesses'], [0.84, 1570, <SchoolIcon key="c" />, 'Schools']] as const).map(([at, x, icon, label]) => {
            const k = ramp(t, dur * at, dur * at + 0.5);
            return k ? <g key={label} transform={`translate(${x} ${410 - 80 * (1 - k)})`} opacity={k}><Doc id={`c${x}`} x={0} y={0} w={380} h={360} turn={x < 900 ? -3 : 3}><g transform="translate(0 -40)">{icon}</g><Text y={142} size={42} weight={700}>{label}</Text></Doc></g> : null;
          })}
        </>
      )}
    >
      <Study wall={{of: 'boards', color: '#8f6040', relief: 3}} panel={undefined} curtain="#6b2f3a" window={{x: -1.6, y: 0.95, w: 1.5, h: 1.45}} night={<NightView w={1.5} h={1.45} moon />}>
        <Picture at={[1.0, 1.75, -2.72]} w={1.0} h={0.78} file="manila_1851.jpg" /><Bookcase at={[2.7, 0, -2.55]} w={1.4} rows={5} seed={3} /><Rug at={[0, 0, -0.1]} w={4} d={2.6} color="#33504c" />
        <Globe at={[-0.75, 2.2, 0.1]} hang={0.65} /><Globe at={[0.9, 2.2, 0.1]} hang={0.65} />
      </Study>
      <Table at={[0, 0, -0.35]} w={1.7} d={0.7} h={0.58} /><Paper at={[0.3, 0.583, -0.25]} rot={[-Math.PI / 2, 0, -0.1]} /><Candle at={[-0.6, 0.58, -0.35]} t={t} h={0.2} /><Books at={[0.62, 0.58, -0.4]} n={3} seed={5} />
      <Cutout who={Rizal} view="front" position={[0, 0, -0.9]} pose={{...idle(t), armL: [26 + 16 * Math.sin(t * 1.7), 70], armR: [-10, -70], holdR: PAGE, blink: blinks(t, 1.6, 4.9, 8.2)}} />
      {([[Katipunero2, -1.45, 0.45, 0], [Student2, -0.78, 0.95, 0.3], [Farmer, 0.85, 0.95, 0.5], [Bonifacio, 1.45, 0.45, 0.7]] as const).map(([who, x, z, s]) => <Cutout key={who.name} who={who} view="back" position={[x, 0, z]} pose={{...idle(t, s), head: 2 * Math.sin(t * 1.3 + s * 6)}} />)}
      <Cutout who={Official} view="side" flip position={[-1.75, 0, -0.5]} pose={{...idle(t, 0.2), blink: blinks(t, 3)}} /><Cutout who={Teacher} view="side" position={[1.75, 0, -0.5]} pose={{...idle(t, 0.6), blink: blinks(t, 4)}} />
    </World>
  );
};

/** 4.2: the order from Despujol, then the route to Dapitan. */
export const Deported: React.FC = () => {
  const {t, dur} = useShot();
  const map = ramp(t, dur * 0.54, dur * 0.62);
  const r = route(ISLANDS, TO_DAPITAN, ramp(t, dur * 0.64, dur * 0.94));
  const give = ramp(t, dur * 0.22, dur * 0.32);
  return (
    <>
      <World
        path={[{at: 0, p: [2.7, 1.3, 3.2], look: [0.9, 1.1, -0.3]}, {at: 0.58, p: [-1.2, 1.3, 3.0], look: [-0.3, 1.1, -0.3]}, {at: 1, p: [-1.5, 1.3, 2.9], look: [-0.4, 1.1, -0.3]}]} focus={[0, 1, 0.1]} lens={{haze: 0.05}}
        sun={{...PALACE_SUN, power: 1.3}} sky={['#d0d4d0', '#8a5a3a', 0.46]} place="Manila" year="1892" over={(on) => <Name on={on} at={[-0.85, 0, 0.1]} from={dur * 0.2}>Gov.-Gen. Eulogio Despujol</Name>}
      >
        <Palace wall="#5f7c80" curtain="#8a2a26"><Picture at={[0, 1.95, -2.94]} w={0.8} h={1.05} fill="#4c3a30" /><Rug at={[0, 0, 0.1]} w={4.4} d={2.6} /><Table at={[-1.6, 0, -1.2]} w={1.4} h={0.66} closed color="#6b3424" /><Candle at={[-1.9, 0.66, -1.2]} t={t} h={0.2} /><Inkwell at={[-1.5, 0.66, -1.1]} /><Books at={[-1.2, 0.66, -1.2]} n={3} /><Bookcase at={[3.0, 0, -2.75]} w={1.2} rows={5} /></Palace>
        <Cutout who={Despujol} view="side" flip position={[-0.85, 0, 0.1]} pose={{armL: [20 + 40 * give, 20 + 20 * give], armR: [6, 10], head: 1 + 3 * give, blink: blinks(t, 1.5, 4.4), holdL: {item: <g transform="translate(0 -60)"><Sheet /></g>, hangs: true}}} />
        <Cutout who={Rizal} view="side" position={[0.7, 0, 0.15]} pose={{...idle(t), head: 3 * give, blink: blinks(t, 2.1)}} /><Cutout who={Guard} view="side" position={[1.5, 0, -0.1]} pose={{...idle(t, 0.5), armL: [34, 34]}} /><Cutout who={Guard} view="front" position={[-2.35, 0, -0.3]} pose={idle(t, 0.2)} />
      </World>
      {map ? (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${100 * (1 - map)}%)`}}>
          <Stage zoom={[1.05, 1.35]} focus={[980, 620]} tilt={[0.8, 0.1]} stand={[shipOnMap(r.end, r.toLeft, 1, 0.62, [960, 520])]}><g transform="translate(960 520) scale(0.62)"><IslandsMap /><RouteLine d={r.d} w={18} /></g></Stage>
        </div>
      ) : null}
    </>
  );
};

/** 4.4: the class in Dapitan. The camera starts at the hut by the sea and comes down to the boys. */
export const DapitanClass: React.FC = () => {
  const {t, dur} = useShot();
  const point = 62 + 22 * ramp(t, dur * 0.3, dur * 0.42) - 14 * ramp(t, dur * 0.7, dur * 0.78) + 2 * Math.sin(t * 2.3);
  const hand = ramp(t, dur * 0.58, dur * 0.68);
  return (
    <World
      path={[{at: 0, p: [-4.2, 2.3, 5.2], look: [0.9, 1.5, -3.5]}, {at: 0.5, p: [-1.3, 1.6, 4.0], look: [0.2, 1.15, -0.9]}, {at: 1, p: [0.5, 1.35, 3.1], look: [0.4, 1.1, -0.9]}]} focus={[0.4, 1.1, -0.5]} lens={{blur: 0.014}}
      sun={BEACH_SUN} sky={['#cfe4f0', '#8a8a58', 0.5]} place="Talisay, Dapitan" dust="#fff4d0"
    >
      <Shore t={t} grass><Hut at={[4.2, 0, -3.6]} turn={-0.35} /><Palm at={[-3.6, 0, -2.4]} h={4.6} lean={0.7} t={t} /><Palm at={[2.5, 0, -2.6]} h={5.2} lean={-0.5} seed={3} t={t} /><Palm at={[7, 0, -1.8]} h={4.4} lean={0.4} seed={5} t={t} /></Shore>
      <Blackboard at={[-0.25, 1.35, -1.5]} w={2.1} h={1.15} size={0.2} lines={['Hello. Bonjour.', 'Guten Tag.']} legs />
      <Table at={[2.3, 0, -0.8]} w={1.1} h={0.56} /><Block at={[2.05, 0.6, -0.75]} size={[0.5, 0.05, 0.14]} of="crate" /><Block at={[2.45, 0.6, -0.85]} size={[0.22, 0.04, 0.05]} of="plain" color="#8d9098" metal={0.4} /><Books at={[2.65, 0.56, -0.7]} n={2} />
      <Cutout who={Rizal} view="front" position={[1.25, 0, -1.15]} pose={{...idle(t), armL: [10 + 30 * Math.max(0, Math.sin(t * 1.9)), 20 + 40 * Math.max(0, Math.sin(t * 1.9))], armR: [point, 8], holdR: {item: <Pointer />}, blink: blinks(t, 1.6, 4.4, 7)}} />
      <Bench at={[-1.0, 0, 0.35]} w={1.5} h={0.22} /><Bench at={[0.95, 0, 0.35]} w={1.5} h={0.22} />
      {([[0, -1.35, 0.35, true], [1, -0.65, 0.4, false], [2, 0.6, 0.35, false], [0, 1.25, 0.4, false], [1, -1.0, 1.25, false], [2, 0.35, 1.3, false]] as const).map(([who, x, z, up], i) => <Cutout key={i} who={STUDENTS[who]} view="back" position={[x, z < 1 ? -0.12 : 0, z]} pose={{...idle(t, i / 6), head: 3 * Math.sin(t * 1.1 + i * 2), ...(up ? {armR: [100 * hand + 4, 62 * hand]} : {})}} />)}
    </World>
  );
};

const kkk = () => paint('kkk', 600, 400, (c) => { c.fillStyle = '#a81f22'; c.fillRect(0, 0, 600, 400); c.fillStyle = '#fff6e4'; c.textAlign = 'center'; c.font = '700 200px Baskerville, serif'; c.fillText('KKK', 300, 265); });

/** 4.5: Bonifacio and the Katipunan at first light. No fighting is shown. */
export const Uprising: React.FC = () => {
  const {t} = useShot();
  const up = ramp(t, 0.6, 1.5);
  return (
    <World
      path={[{p: [-2.6, 0.8, 3.9], look: [-0.2, 1.15, -0.4]}, {p: [0.4, 1.0, 3.3], look: [0, 1.35, -0.5]}]} focus={[0, 1, 0.2]} lens={{haze: 0.015, bloom: 0.34}} sun={{from: [-2.6, 2.4, -9], to: [0, 0.4, 0], color: '#ffa25a', power: 1.25, area: 9}} bulbs={[{at: [1.8, 1.8, 3.4], color: '#ffd0a0', power: 0.55, reach: 2.4}]} sky={['#c0a0b4', '#6a4a44', 0.42]} year="1896" dust="#ffc080"
      over={(on) => <Name on={on} at={[0, 0, 0.35]} from={0.5}>Andrés Bonifacio</Name>}
    >
      <Sky top="#7c4a5c" low="#ffb46a" sun={[-0.28, 0.16, -1]} sunColor="#ffcf86" sunSize={0.06} /><Hills z={-36} h={8} color="#6a4a5a" /><Hills z={-28} h={4} color="#5a4a44" seed={4} />
      <Ground w={100} d={60} at={[0, 0, -10]} of="field" relief={2.5} /><Tufts x={[-7, 7]} z={[-5, 3]} n={1700} color="#8f8a3c" h={0.16} /><Palm at={[-5.2, 0, -5]} h={4.8} t={t} /><Palm at={[5.6, 0, -6]} h={5.4} lean={-0.6} seed={3} t={t} /><Tree at={[8.5, 0, -9]} s={2} color="#5a5a34" /><Hut at={[-8, 0, -10]} turn={0.5} />
      <Banner at={[-0.55, 0, -0.9]} t={t} h={3} w={1.6} tall={1.05} color="#a81f22" map={kkk()} />
      {([[Katipunero1, -1.75, -0.5], [Farmer, 1.7, -0.5], [Katipunero2, -1.0, -0.15], [Katipunero1, 0.95, -0.15], [Farmer, -2.5, -1.2], [Katipunero2, 2.5, -1.2], [Katipunero1, 0.3, -1.6], [Farmer, -1.4, -1.8], [Katipunero2, 1.4, -1.9]] as const).map(([who, x, z], i) => <Cutout key={i} who={who} view="front" position={[x, 0, z]} pose={{...idle(t, i / 4), [x < 0 ? 'armR' : 'armL']: [20 + 96 * ramp(t, 0.6 + i * 0.06, 1.5 + i * 0.06), 30], blink: blinks(t, 1 + i * 0.3)}} />)}
      <Cutout who={Bonifacio} view="front" position={[0, 0, 0.35]} pose={{armR: [12 + 98 * up, 34], armL: [10, 14], blink: blinks(t, 1.2, 3)}} />
    </World>
  );
};

/** 4.6: Valenzuela asks, Rizal counts what is missing. */
export const Consulted: React.FC = () => {
  const {t, dur} = useShot();
  const items: [number, string, React.ReactNode][] = [[0.72, 'Weapons', <RifleIcon key="r" />], [0.8, 'Ships', <g key="s" transform="scale(0.8) translate(0 50)"><Ship at={[0, 0]} toLeft /></g>], [0.89, 'Funds', <CoinIcon key="c" />]];
  return (
    <World
      path={[{at: 0, p: [-3.6, 1.5, 4.0], look: [0.6, 1.2, -2]}, {at: 0.4, p: [-1.5, 1.2, 3.2], look: [0, 1.05, -0.4]}, {at: 1, p: [1.2, 1.15, 3.0], look: [0.15, 1.05, -0.4]}]} focus={[0, 1, 0.1]} lens={{blur: 0.014, bloom: 0.46}}
      sun={EVENING_SUN} bulbs={[{at: [-1.5, 1.8, 3.2], color: '#ffd8ac', power: 0.5, reach: 2.4}]} sky={['#d8b4a4', '#8a6a50', 0.5]} place="Dapitan" year="1896" dust="#ffd09a"
      over={(on) => (
        <>
          <Name on={on} at={[-0.75, 0, 0.15]} from={dur * 0.12}>Pío Valenzuela</Name><Name on={on} at={[0.75, 0, 0.15]} from={dur * 0.42}>José Rizal</Name>
          {items.map(([at, label, icon], i) => {
            const k = ramp(t, dur * at, dur * at + 0.35);
            return k ? <g key={label} transform={`translate(${620 + i * 340} 790) scale(${0.5 + 0.35 * k})`} opacity={k}><Doc id={`w${i}`} x={0} y={0} w={310} h={270} turn={[-3, 1, 3][i]}><g transform="translate(0 -34)">{icon}</g><Text y={108} size={44} weight={700}>{label}</Text><Line d={`M-130 90 L${-130 + 260 * ramp(t, dur * at + 0.4, dur * at + 0.7)} ${90 - 180 * ramp(t, dur * at + 0.4, dur * at + 0.7)}`} w={16} color={RED} /></Doc></g> : null;
          })}
        </>
      )}
    >
      <Shore t={t} evening><Hut at={[-4.6, 0, -2.6]} turn={0.5} /><Palm at={[-2.6, 0, -2]} h={4.6} lean={0.8} t={t} /><Palm at={[3.6, 0, -1.9]} h={5} lean={-0.8} seed={3} t={t} />
        <group position={[2.6, 0.12, -2.5]} rotation={[0, 0.5, 0.07]}><Block at={[0, 0.1, 0]} size={[2, 0.22, 0.42]} of="crate" color="#7a4a2e" /><Block at={[0, 0.23, 0]} size={[1.7, 0.02, 0.28]} of="plain" color="#2b1b14" ink={0} />{[-1, 1].map((s) => <Round key={s} at={[0, 0.2, s * 0.6]} r={0.035} h={2} rot={[0, 0, Math.PI / 2]} of="trunk" color="#b08a4c" />)}</group></Shore>
      <Cutout who={Valenzuela} view="side" flip position={[-0.75, 0, 0.15]} pose={{...talk(t, ramp(t, 0.3, 0.8) * (1 - ramp(t, dur * 0.4, dur * 0.46))), blink: blinks(t, 1.3, 5.2, 9.4)}} />
      <Cutout who={Rizal} view="side" position={[0.75, 0, 0.15]} pose={{...talk(t, ramp(t, dur * 0.46, dur * 0.52)), head: t > dur * 0.55 ? 3 * Math.sin(t * 2.4) : 0, blink: blinks(t, 2.4, 6.6, 10.5)}} />
    </World>
  );
};

/** 4.7: west to Barcelona, back to Manila, and through the gate of Fort Santiago. */
export const BroughtBack: React.FC = () => {
  const {t, dur} = useShot();
  const cut = dur * 0.72;
  const r = route(WORLD, TO_BARCELONA_AND_BACK, ramp(t, dur * 0.2, cut - 0.3));
  const go = ramp(t, cut, dur);
  if (t < cut) {
    return (
      <Stage zoom={[1.04, 1.16]} focus={[900, 480]} tilt={[-0.6, 0.7]} stand={[shipOnMap(r.end, r.toLeft)]}>
        <g transform="translate(960 540) scale(0.64)"><WorldMap places={[STOPS.manila, STOPS.suez, STOPS.barcelona]} /><RouteLine d={r.d} /></g>
        <g opacity={ramp(t, dur * 0.3, dur * 0.36)}><Doc id="cuba" x={330} y={800} w={430} h={130} turn={-2}><Text y={20} size={52} weight={700}>Plan: Cuba</Text><Line d={`M-160 4 H${-160 + 320 * ramp(t, dur * 0.48, dur * 0.52)}`} w={12} color={RED} /></Doc></g>
      </Stage>
    );
  }
  const k = cut / dur;
  return (
    <World
      path={[{at: k, p: [-1.7, 1.2, 5.0], look: [0, 1.45, -1.5]}, {at: 1, p: [0, 1.3, 3.5], look: [0, 1.25, -2.4]}]} focus={[0, 1, 0.6 - 1.9 * go]} lens={{vignette: 0.72}} bulbs={[...GATE_BULBS(t), {at: [-3.5, 3.6, 3.5], color: '#9fb4ee', power: 0.6, reach: 3}]} sky={['#6a78b4', '#5a4a40', 0.34]} place="Fort Santiago, Manila" year="1896" dust="#ffb060"
    >
      <Gate t={t} />
      <Cutout who={Guard} view="front" position={[-1.45, 0, -1.0]} pose={{...idle(t), blink: blinks(t, dur * 0.85)}} /><Cutout who={Guard} view="front" position={[1.45, 0, -1.0]} pose={{...idle(t, 0.5), blink: blinks(t, dur * 0.9)}} />
      <Cutout who={Rizal} view="back" position={[0, 0, 0.8 - 1.9 * go]} pose={climb(t)} /><Cutout who={Guard} view="back" position={[-0.72, 0, 1.5 - 1.9 * go]} pose={climb(t + 0.4)} />
    </World>
  );
};

/** 4.8: the military court. The question he may not ask is struck out. */
export const Court: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <World
      path={[{at: 0, p: [2.6, 1.5, 3.4], look: [0.2, 1.15, -1]}, {at: 0.5, p: [0.5, 1.35, 3.5], look: [0, 1.1, -0.8]}, {at: 1, p: [-0.5, 1.1, 2.5], look: [-0.75, 1.1, 0]}]} focus={[-0.6, 1.1, -0.2]} lens={{haze: 0.07, vignette: 0.68}}
      sun={{...PALACE_SUN, color: '#ffdcaa', power: 1.2}} sky={['#c8b8b0', '#7a5240', 0.52]} place="Manila" year="1896"
      over={<g opacity={ramp(t, dur * 0.34, dur * 0.4)}><Doc id="q" x={1430} y={700} w={640} h={170} turn={2}><Text y={-14} size={42}>Question the witnesses</Text><Text y={46} size={36} font={TYPED} color={RED} weight={700}>NOT ALLOWED</Text><Line d={`M-250 -28 H${-250 + 500 * ramp(t, dur * 0.45, dur * 0.55)}`} w={10} color={RED} /></Doc></g>}
    >
      <Palace wall="#7a3f38" curtain="#4a1a24"><Picture at={[0, 2.1, -2.94]} w={0.7} h={0.9} fill="#4c3a30" /><Block at={[0, 0.12, -1.6]} size={[4.8, 0.24, 2.2]} of="planks" color="#5f3722" ink={0.012} /></Palace>
      <Table at={[0, 0.24, -1.1]} w={3.2} d={0.7} h={0.66} closed color="#5a2c1e" />{[-0.95, 0, 0.95].map((x) => <Paper key={x} at={[x, 0.905, -1.0]} />)}<Candle at={[-1.4, 0.9, -1.1]} t={t} h={0.22} /><Books at={[1.35, 0.9, -1.1]} n={3} seed={5} /><Inkwell at={[0.4, 0.9, -1.05]} />
      {([[Officer1, 0, 1.8], [Officer2, 0.95, 3.2], [Officer3, -0.95, 4.1]] as const).map(([who, x, b]) => <Cutout key={who.name} who={who} view="front" position={[x, 0.24, -1.65]} pose={{...idle(t, b / 5), blink: blinks(t, b, b + 3.2), ...(x === 0 ? {head: 3 * Math.sin(t * 1.9)} : {})}} />)}
      <Cutout who={Rizal} view="side" flip position={[-1.0, 0, 0.35]} pose={{...idle(t), head: -3, look: t > dur * 0.72 ? 'front' : undefined, blink: blinks(t, 2.6, 6)}} /><Cutout who={Guard} view="side" flip position={[-1.9, 0, 0.1]} pose={idle(t, 0.2)} /><Cutout who={Guard} view="side" position={[2.3, 0, 0.2]} pose={idle(t, 0.7)} />
    </World>
  );
};

// Act V ------------------------------------------------------------------------------------------------------------

/** 5.1: Rizal Day at a monument. The statue is our own simple one, not a copy of a real monument. */
export const RizalDay: React.FC = () => {
  const {t, dur} = useShot();
  const go = ramp(t, 0, dur * 0.4);
  const bow = ramp(t, dur * 0.5, dur * 0.62) * (1 - ramp(t, dur * 0.8, dur * 0.9));
  return (
    <World
      path={[{at: 0, p: [-3.2, 0.9, 3.9], look: [0, 1.9, -2]}, {at: 1, p: [1.2, 1.4, 3.8], look: [0, 1.45, -2]}]} focus={[0, 1.6, -1.6]} lens={{blur: 0.01}} sun={{from: [-6, 9, 5], to: [0, 0, -1], color: '#fff0d0', power: 1.15, area: 9}} sky={['#cfe4f4', '#a09880', 0.52]} place="Rizal Day" over={<Tag x={1600} y={110} at={0.5}>December 30</Tag>} dust={false}
    >
      <Plaza t={t} />
      <Cutout who={{...Rizal, scale: 1.02}} view="front" tone="#a88c5e" position={[0, 1.37, -2.15]} pose={{armR: [-12, -74], holdR: {item: <Book />, hangs: true}}} />
      {[-0.95, 0.95].map((x) => <Drawing key={x} box={[-160, -300, 320, 310]} unit={0.0021} position={[x, 0.2, -1.2]}><g transform="translate(0 -214) scale(0.8)"><Wreath /></g></Drawing>)}
      <Drawing box={[-160, -300, 320, 310]} unit={0.0024} position={[0, 0.2, -1.05]}><g transform="translate(0 -214) scale(0.8)"><Wreath /></g></Drawing>
      <Cutout who={Official} view="back" position={[-0.55, 0, 1.1 - 1.0 * go]} pose={{...(go < 1 ? climb(t) : {armR: [10, 10], armL: [10, 10]}), head: 6 * bow}} /><Cutout who={Teacher} view="back" position={[1.2, 0, 0.6]} pose={{...idle(t, 0.5), head: 4 * bow}} />
      <Cutout who={Pupil} view="back" position={[1.85, 0, 0.9]} pose={idle(t, 0.2)} /><Cutout who={PupilGirl} view="back" position={[-1.75, 0, 0.8]} pose={idle(t, 0.7)} /><Cutout who={Pupil} view="back" position={[-2.4, 0, 0.5]} pose={idle(t, 0.4)} />
    </World>
  );
};

/** 5.2: readers appear around Rizal, one after another. */
export const EducatedEnough: React.FC = () => {
  const {t, dur} = useShot();
  const read = (c?: string) => ({item: <Book color={c} />, hangs: true});
  return (
    <World
      path={[{p: [-0.5, 1.15, 2.2], look: [0, 1.1, 0]}, {p: [0.9, 1.6, 4.0], look: [0, 0.95, -0.4]}]} focus={[0, 1, 0.1]} lens={{haze: 0.06}} sun={{from: [2.2, 6.5, -8], to: [0, 0, 0.2], power: 1.4, area: 6}} sky={['#dccfb8', '#7a5236', 0.48]}
    >
      <Study wall={{of: 'wallpaper', color: '#9a7f4e', second: '#8a7042'}} curtain="#46604e" power={1.1}>{[-2.35, 2.35].map((x, i) => <Bookcase key={x} at={[x, 0, -2.55]} w={2.1} rows={6} seed={i * 5 + 1} />)}<Rug at={[0, 0, 0.1]} w={4.2} d={2.6} color="#2c3c5e" /><Books at={[-2.4, 0, 0.1]} n={7} /><Books at={[2.4, 0, 0.2]} n={5} seed={3} /><Books at={[2.0, 0, -0.5]} n={4} seed={6} /><Globe at={[0, 2.35, -0.6]} hang={0.6} power={2} /></Study>
      <Cutout who={Rizal} view="front" position={[0, 0, 0.3]} pose={{armR: [-12, -78], armL: [4, 10], holdR: read('#33405f'), head: 1.4 * Math.sin(t * 0.9), blink: blinks(t, 1.7, 4.8, 8.8)}} />
      {([[Farmer, -0.78, -0.25, 0.42], [Teacher, 0.78, -0.25, 0.5], [Pupil, -1.45, 0.3, 0.58], [PupilGirl, 1.45, 0.3, 0.66]] as const).map(([who, x, z, at]) => {
        const k = ramp(t, dur * at, dur * at + 0.7);
        return k ? <Cutout key={who.name} who={who} view="front" tone={`hsl(24, 20%, ${8 + 92 * k}%)`} position={[x, 0, z]} pose={{armR: [-12, -78], armL: [6, 12], holdR: read(), head: 2 * Math.sin(t + x), blink: blinks(t, 9 + x)}} /> : null;
      })}
    </World>
  );
};

/** 5.3: the claim against the man at work. */
export const Indolence: React.FC = () => {
  const {t, dur} = useShot();
  const dig = Math.sin(t * 2.6);
  return (
    <World
      path={[{p: [2.9, 1.25, 3.6], look: [0.9, 1.05, -0.4]}, {p: [-1.1, 1.3, 3.7], look: [-0.15, 1.05, -0.5]}]} focus={[0, 1, 0]} lens={{blur: 0.014}} sun={COUNTRY_SUN} sky={['#cfe0ea', '#8a7a4a', 0.5]} dust="#fff0c0"
      over={(
        <>
          <g opacity={ramp(t, dur * 0.48, dur * 0.54)}><Doc id="claim" x={430} y={290} w={520} h={120} turn={-2}><Text y={18} size={54} weight={700}>“They are lazy.”</Text><Line d={`M-220 2 H${-220 + 440 * ramp(t, dur * 0.85, dur * 0.92)}`} w={13} color={RED} /></Doc></g>
          <g opacity={ramp(t, 0.4, 0.9)}><Doc id="essay" x={960} y={120} w={920} h={130} turn={1}><Text y={-4} size={48} weight={700}>The Indolence of the Filipinos</Text><Text y={42} size={34}>José Rizal, 1890</Text></Doc></g>
        </>
      )}
    >
      <Country t={t} ground="earth"><Hut at={[4.6, 0, -8]} turn={-0.3} /><Palm at={[-5, 0, -5]} h={4.6} t={t} /><Tree at={[-8, 0, -10]} s={2} /><Tree at={[8.5, 0, -11]} s={2.2} seed={3} /><Tufts x={[-7, 7]} z={[-9, -2.4]} n={2400} color="#7f9a3c" h={0.2} />{Array.from({length: 7}, (_, i) => <Block key={i} at={[0, 0.02, -2.2 + i * 0.42]} size={[14, 0.09, 0.16]} of="earth" color="#8a5a34" ink={0} rot={[0.5, 0, 0]} />)}</Country>
      <Cutout who={Farmer} view="side" position={[0.05, 0, -0.95]} pose={{armL: [44 + 14 * dig, 34], armR: [34 + 14 * dig, 40], legL: [12, 10], legR: [-12, 0], head: 8, holdL: {item: <Hoe />}}} /><Cutout who={Farmer} view="side" flip position={[2.6, 0, -2.6]} pose={{armL: [44 - 14 * dig, 34], armR: [34 - 14 * dig, 40], legL: [12, 10], legR: [-12, 0], head: 8, holdL: {item: <Hoe />}}} />
      <Cutout who={Alcalde} view="side" flip position={[-1.3, 0, 0.35]} pose={{...idle(t), armL: [62 * ramp(t, dur * 0.45, dur * 0.52), 14], blink: blinks(t, 2.2, 6)}} /><Cutout who={Friar} view="side" flip position={[-1.95, 0, 0.0]} pose={{...idle(t, 0.4), armL: [30, 80]}} />
      <Cutout who={Rizal} view="side" position={[1.15, 0, 0.4]} pose={{...idle(t), armL: [40, 60], blink: blinks(t, 1.4, 5.1), holdL: {item: <g transform="translate(0 -70)"><Sheet /></g>, hangs: true}}} />
    </World>
  );
};

/** 5.5, first line: a crowded public classroom with few books. */
export const Classroom: React.FC<{len: number}> = ({len}) => {
  const {t, dur} = useShot();
  return (
    <World path={[{at: 0, p: [-2.9, 1.7, 3.3], look: [0.2, 0.9, -1.4]}, {at: len / dur, p: [-0.3, 1.35, 2.7], look: [0.2, 0.95, -1.6]}]} focus={[0, 0.8, 0]} lens={{haze: 0.02, blur: 0.014}} sun={SCHOOL_SUN} sky={['#f0f4ee', '#b8b090', 0.72]} dust="#fff8e0">
      <School /><Blackboard at={[-0.9, 1.75, -3.44]} w={2.9} h={1.2} lines={['Reading lesson', 'Read the story. Then answer.']} size={0.2} />
      <Table at={[1.9, 0, -2.3]} w={1.2} h={0.62} closed /><Books at={[2.2, 0.62, -2.3]} n={2} />
      <Cutout who={Teacher} view="front" position={[0.95, 0, -2.5]} pose={{...idle(t), armL: [10, 20], armR: [70, 30], blink: blinks(t, 1.4)}} />
      {[0, 1, 2, 3].flatMap((row) => Array.from({length: 7}, (_, i) => {
        const [x, z] = [-2.7 + i * 0.86 + (row % 2) * 0.12, -1.35 + row * 0.95];
        return <group key={`${row}${i}`}><ArmChair at={[x, 0, z]} /><Cutout who={[Pupil, PupilGirl][(i * 3 + row) % 2]} view="back" position={[x, -0.2, z]} pose={{...idle(t, (i * 7 + row * 3) / 10), head: 3 * Math.sin(t * 1.2 + i * 2 + row)}} /></group>;
      }))}
    </World>
  );
};
