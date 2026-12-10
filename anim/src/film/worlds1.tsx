import {Figure} from '../characters/Figure';
import {Book, Hoe, Sheet, Suitcase} from '../characters/held';
import {INK} from '../characters/ink';
import {blinks, climb, idle, SIT, talk, walk} from '../characters/motions';
import {Paciano} from '../characters/Paciano';
import {Burgos, DelPilar, Farmer, Gomez, Guard, LopezJaena, Student1, Student2, Ventura, Zamora} from '../characters/People';
import {Pepe} from '../characters/Pepe';
import {Rizal, YoungRizal} from '../characters/Rizal';
import {Teodora} from '../characters/Teodora';
import {Cutout, Drawing} from '../look/Drawing';
import {Bench, Blackboard, Bookcase, Books, Candle, Cane, Chair, flicker, Glass, Hut, Palm, Paper, Rug, Table, Tree, Tufts} from '../look/props';
import {Ball, Block, World, type V3} from '../look/World';
import {LagunaMap} from './maps';
import {Doc, ramp, Text, useShot} from './parts';
import {FrontPage, Name} from './papers';
import {Arcade, ARCADE_SUN, Cafe, CAFE_BULBS, Cargo, CityWall, Country, COUNTRY_SUN, Fence, FIELD_SUN, Harbor, NightRoom, PLANK, PrintShop, SHOP_SUN, StoneHouse, Study} from './sets';

// Solid scenes for the opening and Acts I and II. In each one the camera travels from one place to another.

const CASE = {item: <Suitcase />, hangs: true};
const ORDER = {item: <g transform="translate(0 -60)"><Sheet /></g>, hangs: true};

/** O2: he walks along the quay, shows his papers, and climbs the gangplank. */
export const Boarding: React.FC = () => {
  const {t, dur} = useShot();
  const along = ramp(t, 0, dur * 0.44);
  const up = ramp(t, dur * 0.56, dur);
  const shown = ramp(t, dur * 0.4, dur * 0.46) * (1 - ramp(t, dur * 0.52, dur * 0.57));
  const x = -1.75 + (PLANK.x + 1.75) * along;
  const turned = t > dur * 0.545;
  const at: V3 = [x, PLANK.deck * 0.96 * up + (up ? 0.05 : 0), 0.4 - 0.3 * ramp(t, dur * 0.52, dur * 0.57) - (PLANK.foot - PLANK.head) * 0.94 * up];
  return (
    <World
      path={[{at: 0, p: [-3.3, 1.2, 3.5], look: [-1.1, 1.05, -0.4]}, {at: 0.48, p: [0.2, 1.35, 4.1], look: [1.1, 1.1, -0.5]}, {at: 1, p: [1.0, 1.75, 4.5], look: [1.2, 1.75, -1.8]}]}
      focus={at} sun={{from: [-5, 8, 7], to: [0.5, 0, -1], area: 9, power: 1.1}} sky={['#bcd4f0', '#8a6a50', 0.5]} place="Manila" year="1882" dust={false}
    >
      <Harbor t={t} /><Cargo />
      <Cutout who={Guard} view="side" position={[2.15, 0, 0.35]} pose={{...idle(t), armL: [16 + 36 * shown, 20 + 20 * shown], head: 4 * shown, blink: blinks(t, 1.2, 3.1, 6)}} />
      <Cutout who={YoungRizal} view={turned ? 'back' : 'side'} flip={!turned} position={at} pose={turned ? {...climb(t), holdL: CASE} : {...(along < 1 ? walk(along * 4.7) : idle(t)), look: shown > 0.5 ? undefined : 'front', blink: blinks(t, 1.9), ...(shown ? {armR: [56 * shown, 30], holdR: ORDER} : {}), holdL: CASE}} />
    </World>
  );
};

/** O4: the shadow of an army fades, and what stays is a student in a lecture room. */
export const NotAnArmy: React.FC = () => {
  const {t, dur} = useShot();
  const army = 1 - ramp(t, dur * 0.34, dur * 0.5);
  const go = ramp(t, dur * 0.12, dur * 0.72);
  const x = -2.5 + 2.45 * go;
  return (
    <World
      path={[{p: [-2.3, 1.2, 3.3], look: [-1.2, 1.15, -1.2]}, {p: [0.9, 1.25, 3.2], look: [0.25, 1.08, -0.8]}]} focus={[x, 1, 0.2]}
      sun={{from: [6.4, 6, -8], to: [1.1, 0.2, 0], color: '#ffe6ba', power: 1.5, area: 6}} sky={['#e0d8c8', '#7a5a40', 0.5]} lens={{haze: 0.12}} place="Madrid"
    >
      <Study wall={{of: 'plaster', color: '#9ea68e'}} window={{x: 2.5, y: 1, w: 1.2, h: 1.4}} power={1.15}>
        <Blackboard at={[-0.2, 1.72, -2.74]} w={2.7} h={1.25} lines={['Medicina']} size={0.27} draw={(c) => { c.strokeStyle = '#eef0e0'; c.lineWidth = 9; c.beginPath(); c.arc(1790, 250, 60, 0, 7); c.moveTo(1790, 310); c.lineTo(1790, 620); for (let i = 0; i < 4; i++) { c.moveTo(1690 + i * 8, 370 + i * 46); c.lineTo(1890 - i * 8, 370 + i * 46); } c.moveTo(1690, 370); c.lineTo(1650, 560); c.moveTo(1890, 370); c.lineTo(1930, 560); c.moveTo(1790, 620); c.lineTo(1740, 840); c.moveTo(1790, 620); c.lineTo(1840, 840); c.stroke(); c.font = '84px Baskerville'; c.fillStyle = '#c9d0bd'; c.fillText('cráneo · costillas · fémur', 900, 780); }} />
        <Table at={[1.35, 0, -1.4]} w={1.5} h={0.66} closed /><Books at={[0.95, 0.66, -1.4]} n={4} /><group position={[1.75, 0.66, -1.35]}><Block at={[0, 0.015, 0]} size={[0.24, 0.03, 0.2]} /><Ball at={[0, 0.2, 0]} r={0.125} squash={[0.86, 1, 1]} color="#eadfc4" /><Block at={[0, 0.08, 0.04]} size={[0.13, 0.08, 0.14]} of="plain" color="#eadfc4" ink={0.004} />{[-1, 1].map((s) => <Ball key={s} at={[s * 0.045, 0.2, 0.105]} r={0.032} color="#1d120d" />)}</group>
        <Bench at={[-1.9, 0, 0.9]} w={1.9} /><Bench at={[1.3, 0, 1.1]} w={2} />
      </Study>
      {army ? [-2.1, -1.35].map((z, r) => (
        <Drawing key={z} box={[-1100, -1060, 2200, 1070]} unit={0.0019} position={[-0.7 + r * 0.35, 0, z]} sharpness={0.8}>
          <g opacity={0.9 * army}>
            {[-960, -520, -80, 360, 800].map((p, i) => (
              <g key={p} transform={`translate(${p} 0)`} fill="#0d080c">
                <path d="M-150 0 V-380 C-150 -470 -90 -500 -62 -520 C-118 -560 -126 -640 -96 -700 V-790 H96 V-700 C126 -640 118 -560 62 -520 C90 -500 150 -470 150 -380 V0 Z" /><path d={`M112 -330 L${134 + (i % 2) * 8} -1010 L154 -1010 L150 -330 Z`} />
              </g>
            ))}
          </g>
        </Drawing>
      )) : null}
      <Cutout who={YoungRizal} view="side" flip position={[x, 0, 0.2]} pose={{...(go < 1 ? walk(go * 4) : idle(t)), armL: [34, 78], look: go > 0.97 ? 'front' : undefined, blink: blinks(t, 1.1, 4.6), holdL: {item: <Book />, hangs: true}}} />
    </World>
  );
};

// Act I ------------------------------------------------------------------------------------------------------------

/** 1.1: the rented cane land, with the map of Calamba over it. */
export const CaneField: React.FC = () => {
  const {t, dur} = useShot();
  const dig = Math.sin(t * 2.6);
  const show = ramp(t, dur * 0.5, dur * 0.62);
  return (
    <World
      path={[{p: [-3.4, 1.0, 3.1], look: [-1, 1.0, -0.6]}, {p: [0.7, 1.45, 3.7], look: [0.35, 1.0, -0.8]}]} focus={[-0.3, 1, 0.2]} lens={{blur: 0.018}}
      sun={COUNTRY_SUN} sky={['#cfe0ea', '#8a7a4a', 0.5]} place="Calamba, Laguna" dust="#fff0c0"
      over={<g opacity={show} transform={`translate(1470 ${360 - 60 * (1 - show)}) rotate(2) scale(0.28)`}><LagunaMap estate /></g>}
    >
      <Country t={t} ground="earth">
        <Cane x={[-9, 9]} z={[-9, -2.6]} rows={9} per={26} /><Cane x={[-5.5, -2.6]} z={[-2, 1.4]} rows={5} per={5} h={1.9} seed={3} /><Cane x={[2.9, 6.5]} z={[-2, 0.8]} rows={4} per={6} h={1.9} seed={6} />
        <Tufts x={[-5, 5]} z={[-2, 2.6]} n={420} color="#8a8a3c" h={0.12} /><Tree at={[-8, 0, -13]} s={2} /><Tree at={[9, 0, -14]} s={2.3} seed={4} /><Hut at={[5.8, 0, -10]} turn={-0.4} />
      </Country>
      <Cutout who={Farmer} view="side" position={[-1.6, 0, -1.1]} pose={{armL: [44 + 12 * dig, 34], armR: [34 + 12 * dig, 40], legL: [12, 10], legR: [-12, 0], head: 8 + 2 * dig, holdL: {item: <Hoe />}}} />
      <Cutout who={Farmer} view="side" flip position={[1.75, 0, -1.4]} pose={{armL: [40 - 12 * dig, 34], armR: [30 - 12 * dig, 40], legL: [10, 10], legR: [-12, 0], head: 8 - 2 * dig, holdL: {item: <Hoe />}}} />
      <Cutout who={Teodora} view="front" position={[-0.45, 0, 0.35]} pose={{...idle(t), blink: blinks(t, 1.5, 4.8)}} />
      <Cutout who={Pepe} view="front" position={[0.2, 0, 0.5]} pose={{...idle(t, 0.4), armR: [10, 20], blink: blinks(t, 2.6, 5.4)}} />
    </World>
  );
};

/** 1.2: along the shelves of the family library. */
export const Library: React.FC = () => {
  const {t} = useShot();
  return (
    <World
      path={[{p: [-2.6, 1.05, 1.0], look: [-1.6, 1.0, -2.2], fov: 38}, {p: [1.7, 1.35, 1.7], look: [1.2, 0.85, -1.2], fov: 38}]} focus={[0.6, 1, -1.9]} lens={{blur: 0.02}}
      bulbs={[{at: [0.35, 1.06, -0.75], color: '#ffae55', power: 1.5 * flicker(t), reach: 1.0, shadow: true}, {at: [-2.2, 2.2, -0.8], color: '#ffca8a', power: 0.75, reach: 1.1}]} sky={['#8a7a8a', '#5a3a28', 0.34]} place="Calamba, Laguna"
    >
      <NightRoom t={t} />
      {[-2.35, -0.62, 1.1].map((x, i) => <Bookcase key={x} at={[x, 0, -2.18]} w={1.68} rows={6} seed={i * 3 + 1} />)}
      <Table at={[0.65, 0, -0.7]} w={1.5} h={0.62} /><Candle at={[0.35, 0.62, -0.75]} t={t} h={0.3} /><Books at={[1.05, 0.62, -0.75]} n={4} seed={2} /><Books at={[-0.75, 0, -1.2]} n={6} seed={7} /><Chair at={[1.85, 0, -0.3]} turn={Math.PI - 0.4} />
      <Cutout who={Pepe} view="side" position={[1.55, 0, -0.35]} pose={{...SIT, armL: [40, 60], armR: [34, 66], head: 8, blink: blinks(t, 2.6), holdL: {item: <Book color="#3f5a56" />, hangs: true}}} />
    </World>
  );
};

/** 1.4: a guard brings a paper to Teodora at the fence. The picture does not say what the dispute was about. */
export const Dispute: React.FC = () => {
  const {t, dur} = useShot();
  const arrive = ramp(t, 0, dur * 0.5);
  return (
    <World
      path={[{p: [3.4, 1.15, 3.9], look: [1.3, 1.05, -0.6]}, {p: [-0.9, 1.3, 3.3], look: [0.05, 1.05, -0.4]}]} focus={[-0.2, 1, 0.3]} lens={{blur: 0.016}}
      sun={COUNTRY_SUN} sky={['#cfe0ea', '#8a7a4a', 0.5]} place="Calamba, Laguna" year="1871" dust="#fff0c0" over={(on) => <Name on={on} at={[-0.62, 0, 0.3]} from={dur * 0.45}>Teodora Alonso</Name>}
    >
      <Country t={t}>
        <StoneHouse at={[-2.6, 0, -7]} turn={0.22} /><Fence z={-0.8} from={-5.5} to={7} gap={[-1.3, 1.1]} /><Tufts x={[-6, 6]} z={[-3, 3]} n={1300} />
        <Palm at={[4.2, 0, -5.5]} h={4.4} lean={-0.6} t={t} /><Palm at={[-7.2, 0, -5]} h={4.8} seed={4} t={t} /><Tree at={[7.5, 0, -9]} s={1.7} /><Tree at={[2.6, 0, -11]} s={1.6} seed={5} />
      </Country>
      <Cutout who={Teodora} view="side" flip position={[-0.62, 0, 0.3]} pose={{...idle(t), head: -2 + 3 * arrive, blink: blinks(t, 1.8, 3.6)}} />
      <Cutout who={Guard} view="side" position={[2.5 - 2.05 * arrive, 0, 0.3]} pose={{...(arrive < 1 ? walk(3.4 * arrive) : idle(t)), armL: [46 * ramp(t, dur * 0.46, dur * 0.6), 30], holdL: ORDER}} />
    </World>
  );
};

/** 1.6: the three priests on the field outside the walls. Their eyes close and the picture goes dark. No weapon, no execution. */
export const ThreePriests: React.FC = () => {
  const {t, dur} = useShot();
  const dark = ramp(t, dur * 0.84, dur * 0.97);
  const shut = t > dur * 0.78;
  return (
    <>
      <World
        path={[{p: [-1.5, 1.5, 4.4], look: [-0.5, 1.15, -2]}, {p: [0.15, 1.5, 1.35], look: [0, 1.3, -3]}]} focus={[0, 1.2, -2.6]} lens={{blur: 0.016, vignette: 0.7}}
        sun={FIELD_SUN} sky={['#d8a8a0', '#7a6a3a', 0.4]} place="Bagumbayan, Manila" year="1872" dust="#ffd0a0"
        over={(on) => ([['Mariano Gomez', -0.82, 0.5, 0], ['José Burgos', 0, 0.56, 0.22], ['Jacinto Zamora', 0.82, 0.62, 0]] as const).map(([who, x, at, up]) => <Name key={who} on={on} at={[x, 0.34 + up, -2.7]} from={dur * at}>{who}</Name>)}
      >
        <CityWall t={t} />
        <Block at={[0, 0.17, -2.8]} size={[3.9, 0.34, 1.7]} of="crate" color="#8a5a34" /><Block at={[0, 0.09, -1.82]} size={[0.95, 0.18, 0.36]} of="crate" color="#8a5a34" seed={3} />
        {([[Gomez, -0.82, 0], [Burgos, 0, 0.3], [Zamora, 0.82, 0.6]] as const).map(([who, x, s]) => <Cutout key={who.name} who={who} view="front" position={[x, 0.34, -2.7]} pose={{...idle(t, s), head: 4 * ramp(t, dur * 0.7, dur * 0.8) * (x < 0 ? 1 : -1), blink: shut || blinks(t, 1.4 + s * 3, 5.2 + s)}} />)}
        <Cutout who={Guard} view="front" position={[-2.5, 0, -2.3]} pose={idle(t)} /><Cutout who={Guard} view="front" position={[2.5, 0, -2.3]} pose={idle(t, 0.5)} />
        {([[Farmer, -1.75, 0.2], [Student2, 1.7, 0.35], [Farmer, 2.55, -0.5], [Teodora, -2.7, -0.6], [Student1, -1.3, 1.9], [Farmer, 1.35, 2.2]] as const).map(([who, x, z], i) => <Cutout key={i} who={who} view="back" tone="#8f7f86" sharpness={1} position={[x, 0, z]} pose={idle(t, i / 5)} />)}
      </World>
      <div style={{position: 'absolute', inset: 0, background: '#070304', opacity: 0.92 * dark}} />
    </>
  );
};

/** 1.7: Burgos teaches Paciano under the arches. */
export const Mentor: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <World
      path={[{p: [-2.9, 1.15, 3.2], look: [-1.1, 1.15, -0.8]}, {p: [0.9, 1.3, 3.5], look: [0.1, 1.1, -0.3]}]} focus={[0, 1, 0.2]} lens={{blur: 0.016, haze: 0.04}}
      sun={ARCADE_SUN} sky={['#dfe4da', '#a86a44', 0.5]} place="San José, Manila" over={(on) => <><Name on={on} at={[-0.55, 0, 0.2]}>Father José Burgos</Name><Name on={on} at={[0.75, 0, 0.2]} from={dur * 0.5}>Paciano</Name></>}
    >
      <Arcade t={t} />
      <Cutout who={Burgos} view="side" flip position={[-0.55, 0, 0.2]} pose={{...talk(t, ramp(t, 0.1, 0.7)), blink: blinks(t, 1.5)}} />
      <Cutout who={Paciano} view="side" position={[0.75, 0, 0.2]} pose={{...idle(t), armL: [26, 72], head: 3 * Math.sin(t * 1.7), holdL: {item: <Book color="#3f5a56" />, hangs: true}, blink: blinks(t, 2.2)}} />
    </World>
  );
};

/** 1.8: Paciano sits Pepe down by candlelight and tells him. */
export const BrothersTalk: React.FC = () => {
  const {t, dur} = useShot();
  const say = ramp(t, dur * 0.34, dur * 0.46);
  const sad = ramp(t, dur * 0.6, dur * 0.78);
  return (
    <World
      path={[{at: 0, p: [2.5, 1.5, 2.7], look: [0.1, 1.15, -1.4]}, {at: 0.45, p: [0.6, 1.2, 3.1], look: [0, 0.9, -0.2]}, {at: 1, p: [-0.15, 1.05, 2.65], look: [0.1, 0.85, 0]}]} focus={[0, 0.9, 0.15]} lens={{blur: 0.02, vignette: 0.72}}
      bulbs={[{at: [0, 0.98, -0.25], color: '#ffab52', power: 1.9 * flicker(t), reach: 1.0, shadow: true}, {at: [-0.2, 1.9, -2.2], color: '#7f9be0', power: 0.8, reach: 1.0}]} sky={['#6a74a8', '#4a3024', 0.26]} place="Calamba, Laguna" year="1872" dust="#ffc87a"
    >
      <NightRoom t={t} /><Rug at={[0, 0, 0]} w={3.2} d={2} color="#5a2a2e" />
      <Table at={[0, 0, -0.35]} w={0.8} d={0.5} h={0.58} /><Candle at={[0, 0.58, -0.3]} t={t} h={0.26} /><Books at={[0.22, 0.58, -0.45]} n={2} seed={4} />
      <Chair at={[-0.68, 0, 0.08]} seat={0.25} /><Chair at={[0.62, 0, 0.08]} seat={0.2} turn={Math.PI} />
      <Cutout who={Paciano} view="side" flip position={[-0.62, 0, 0.14]} pose={{...SIT, armL: [40 + 22 * say + 5 * say * Math.sin(t * 5), 34 + 20 * say], armR: [30, 40], head: 5 + 2 * Math.sin(t * 2.2) * say, blink: blinks(t, 1.3, 3.4, 5.6)}} />
      <Cutout who={Pepe} view="side" position={[0.56, 0, 0.14]} pose={{...SIT, armL: [34, 30], armR: [30, 30], head: -6 + 15 * sad, blink: blinks(t, 2.1, 4.4) || sad > 0.9}} />
    </World>
  );
};

// Act II -----------------------------------------------------------------------------------------------------------

/** 2.2: a loud table, and Rizal alone at the other end of the same café. */
export const NoBrotherhood: React.FC = () => {
  const {t} = useShot();
  return (
    <World path={[{p: [-1.7, 1.2, 2.9], look: [-0.7, 1.0, 0]}, {p: [1.5, 1.25, 2.7], look: [2.2, 1.05, -1.2]}]} focus={[0.6, 1, -0.4]} bulbs={CAFE_BULBS(t)} sky={['#c08a74', '#6a3020', 0.46]} place="Madrid" year="1883" dust="#ffc880">
      <Cafe />
      <Glass at={[-0.8, 0.5, 0.2]} /><Glass at={[-0.4, 0.5, 0.05]} /><Glass at={[1.85, 0.5, -0.65]} wine={false} />
      <Cutout who={Ventura} view="front" position={[-0.6, 0, -0.55]} pose={{...idle(t, 0.3), armR: [30 + 10 * Math.sin(t * 4), 60], head: 4 * Math.sin(t * 3), blink: blinks(t, 0.9)}} />
      <Cutout who={Student1} view="side" flip position={[-1.35, 0, 0.18]} pose={{...SIT, armL: [58 + 12 * Math.sin(t * 6), 46], armR: [30, 60], head: 3 * Math.sin(t * 5), blink: blinks(t, 1.6)}} />
      <Cutout who={Student2} view="side" position={[0.16, 0, 0.18]} pose={{...SIT, armL: [72 + 12 * Math.sin(t * 5.2 + 2), 40], armR: [20, 60], head: -3 * Math.sin(t * 4.4), blink: blinks(t, 1.1)}} />
      <Cutout who={YoungRizal} view="side" position={[2.55, 0, -1.05]} pose={{...idle(t), look: t > 2.3 ? 'front' : undefined, head: 2, blink: blinks(t, 3)}} />
    </World>
  );
};

/** 2.4: Rizal speaks, and the dark figures around the table turn to him and take on color. */
export const GetOrganized: React.FC = () => {
  const {t, dur} = useShot();
  const lit = (at: number) => `hsl(20, 12%, ${20 + 80 * ramp(t, at, at + 0.45)}%)`;
  const turned = (at: number) => t > at + 0.2;
  return (
    <World path={[{p: [-1.6, 1.45, 3.9], look: [-0.5, 1.0, -0.2]}, {p: [-0.1, 1.2, 2.7], look: [-0.5, 1.05, -0.3]}]} focus={[-0.5, 1, -0.5]} bulbs={CAFE_BULBS(t)} sky={['#c08a74', '#6a3020', 0.46]} place="Madrid" dust="#ffc880">
      <Cafe table={false} />
      <Table at={[-0.5, 0, 0]} w={1.5} d={0.6} h={0.5} color="#6b3a24" />{[-1, -0.35, 0.05].map((x) => <Glass key={x} at={[x, 0.5, 0.1]} />)}<Paper at={[-0.65, 0.503, 0.05]} rot={[-Math.PI / 2, 0, 0.2]} />
      <Cutout who={Rizal} view="front" position={[-0.5, 0, -0.5]} pose={{armR: [22 + 5 * Math.sin(t * 5), 92], armL: [22 - 5 * Math.sin(t * 5), 92], head: 2 * Math.sin(t * 2.4), blink: blinks(t, 0.8)}} />
      {([[Student1, -1.75, 0.0, dur * 0.12], [LopezJaena, -1.3, -0.65, dur * 0.24], [Student2, 0.32, -0.65, dur * 0.32], [Ventura, 0.78, 0.0, dur * 0.42]] as const).map(([who, x, z, at]) => (
        <Cutout key={who.name} who={who} view={turned(at) ? 'side' : 'back'} flip={x < -0.5} tone={lit(at)} position={[x, 0, z]} pose={idle(t, x)} />
      ))}
    </World>
  );
};

/** 2.5: the two editors at the press. Rizal is on his own card: he wrote for the paper from abroad and was not in the room. */
export const Newspaper: React.FC = () => {
  const {t, dur} = useShot();
  const page = ramp(t, dur * 0.6, dur * 0.7);
  const card = ramp(t, dur * 0.42, dur * 0.5);
  const pull = Math.max(0, Math.sin(t * 2.1));
  return (
    <World
      path={[{p: [-2.6, 1.15, 3.0], look: [-0.9, 1.2, -1.2]}, {p: [1.5, 1.3, 3.4], look: [0.75, 1.15, -0.8]}]} focus={[-0.3, 1, -0.2]} lens={{haze: 0.07}}
      sun={SHOP_SUN} bulbs={[{at: [1.9, 2.2, 0.2], color: '#ffb765', power: 0.7, reach: 1.4}]} sky={['#c8a890', '#6a3a24', 0.42]} place="Barcelona" year="1889" dust="#ffeac0"
      over={(on) => (
        <>
          <Name on={on} at={[-1.2, 0, -0.15]} from={0.5}>Marcelo H. del Pilar</Name><Name on={on} at={[1.15, 0, -0.25]} from={dur * 0.2}>Graciano López Jaena</Name>
          <g transform={`translate(1180 ${520 + 900 * (1 - page)}) scale(0.95)`}><FrontPage id="front" /></g>
          <g transform={`translate(1660 ${520 - 1000 * (1 - card)})`}><Doc id="writer" x={0} y={0} w={380} h={560} turn={3}><clipPath id="wr"><path d="M-165 -255 H165 V160 H-165 Z" /></clipPath><path d="M-165 -255 H165 V160 H-165 Z" fill="#b9a27a" /><g clipPath="url(#wr)"><g transform="translate(0 -225) scale(0.62)"><Figure who={Rizal} view="front" pose={{...idle(t), blink: blinks(t, 5, 7.5)}} /></g></g><path d="M-165 -255 H165 V160 H-165 Z" fill="none" stroke={INK} strokeWidth={6} /><Text y={212} size={42} weight={700}>José Rizal</Text><Text y={254} size={32}>writer</Text></Doc></g>
        </>
      )}
    >
      <PrintShop t={t} down={pull} file="solidaridad.jpg" stack="solidaridad.jpg" />
      <Cutout who={DelPilar} view="side" flip position={[-1.2, 0, -0.15]} pose={{...idle(t), armL: [58 + 8 * Math.sin(t * 1.4), 62], head: 4, blink: blinks(t, 1.6, 5), holdL: {item: <g transform="translate(0 -60)"><Sheet /></g>, hangs: true}}} />
      <Cutout who={LopezJaena} view="side" position={[1.15, 0, -0.25]} pose={{...idle(t, 0.5), armL: [64 - 14 * pull, 20 + 20 * pull], armR: [40, 40], head: 3 * pull, blink: blinks(t, 2.5, 6)}} />
    </World>
  );
};
