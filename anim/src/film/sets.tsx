import {Photo} from '../look/Drawing';
import {Banner, Barrel, Bollard, Bookcase, Bottle, CafeChair, Candle, Clouds, Crate, Curtains, Drying, flicker, Globe, Hills, Many, paint, Palm, Picture, Press, Roof, RoundTable, Sea, Tree, Tufts, Window} from '../look/props';
import {tint} from '../look/surfaces';
import {Ball, Block, Ground, Round, Sky, Wall, type Hole, type Skin, type V3} from '../look/World';

// The places of the film, as solid sets that several shots share. Each one is open on the side of the camera.

/** A room. The middle of its floor is (0, 0, 0); the back wall stands at -d/2. Openings are listed for each wall, seen from inside. */
export const Room: React.FC<{
  w: number; d: number; h: number;
  wall: Skin; floor: Skin; ceiling?: string | false; base?: string; panel?: string; beams?: string;
  back?: Hole[]; left?: Hole[]; right?: Hole[];
  /** What fills an opening. */
  fill?: (hole: Hole, side: 'back' | 'left' | 'right') => React.ReactNode;
}> = ({w, d, h, wall, floor, ceiling = '#5d5048', base = '#3a2318', panel, beams, back = [], left = [], right = [], fill}) => {
  const side = (name: 'back' | 'left' | 'right', long: number, holes: Hole[], at: V3, turn: number) => {
    const low = holes.filter((o) => o.y < 0.1);
    const parts = [...low].sort((a, b) => a.x - b.x).reduce<[number, number][]>((list, o) => { const [l] = list[list.length - 1]; return [...list.slice(0, -1), [l, o.x - o.w / 2], [o.x + o.w / 2, long / 2]]; }, [[-long / 2, long / 2]]);
    return (
      <Wall key={name} w={long} h={h} holes={holes} at={at} rot={[0, turn, 0]} {...wall}>
        {parts.map(([a, b], i) => (
          <group key={i} position={[(a + b) / 2, 0, 0]}>
            <Block at={[0, 0.07, 0.02]} size={[b - a, 0.14, 0.05]} color={base} />
            {panel ? <><Block at={[0, 0.46, 0.012]} size={[b - a, 0.92, 0.03]} color={panel} of="boards" ink={0} /><Block at={[0, 0.94, 0.035]} size={[b - a, 0.07, 0.08]} color={tint(panel, 0.08)} />{Array.from({length: Math.max(1, Math.round((b - a) / 0.62))}, (_, k, all = Math.max(1, Math.round((b - a) / 0.62))) => <Block key={k} at={[((k + 0.5) / all - 0.5) * (b - a), 0.52, 0.035]} size={[(b - a) / all - 0.14, 0.56, 0.03]} color={tint(panel, -0.12)} seed={k} />)}</> : null}
          </group>
        ))}
        <Block at={[0, h - 0.07, 0.04]} size={[long, 0.13, 0.1]} color={base} />
        {fill ? holes.map((o, i) => <group key={i}>{fill(o, name)}</group>) : null}
      </Wall>
    );
  };
  return (
    <>
      <Ground w={w} d={d} {...floor} />
      {side('back', w, back, [0, 0, -d / 2], 0)}{side('left', d, left, [-w / 2, 0, 0], Math.PI / 2)}{side('right', d, right, [w / 2, 0, 0], -Math.PI / 2)}
      {ceiling ? <Block at={[0, h + 0.1, 0]} size={[w + 0.6, 0.2, d + 0.6]} of="boards" color={ceiling} ink={0} /> : null}
      {beams ? Array.from({length: Math.round(d / 1.3)}, (_, i, all = Math.round(d / 1.3)) => <Block key={i} at={[0, h - 0.1, ((i + 0.5) / all - 0.5) * d]} size={[w, 0.2, 0.16]} color={beams} seed={i} />) : null}
    </>
  );
};

// Madrid --------------------------------------------------------------------------------------------------------------------

/** Lamps of the café, for the World around it. */
export const CAFE_BULBS = (t: number) => [
  {at: [-0.5, 2.15, 0.1] as V3, color: '#ffb765', power: 0.95 * flicker(t * 0.3), reach: 1.5, shadow: true},
  {at: [2.1, 1.75, -3] as V3, color: '#ff9f4a', power: 0.9, reach: 1.15},
  {at: [-2.6, 1.75, -3] as V3, color: '#ff9f4a', power: 0.8, reach: 1.1},
];

export const Cafe: React.FC<{table?: boolean}> = ({table = true}) => (
  <>
    <Room w={10} d={7} h={3.3} wall={{of: 'damask'}} floor={{of: 'checker', rough: 0.38, relief: 0.4}} panel="#4a2114" base="#2a130c" ceiling="#3a2018" beams="#2a130c" left={[{x: 0.6, y: 1.05, w: 1.1, h: 1.5}]} fill={(o) => <Window hole={o} glass="#3d56a0" power={0.55} cols={2} />} />
    <Picture at={[-1.9, 1.95, -3.46]} w={1.5} h={0.85} fill="#2b3442" /><Picture at={[0.15, 1.95, -3.46]} w={0.55} h={0.75} fill="#4a3a24" /><Picture at={[-3.9, 1.9, -3.46]} w={0.7} h={0.95} fill="#5a3a24" />
    {[-3.05, -0.55, 0.85, 4.4].map((x) => <Globe key={x} at={[x, 1.85, -3.28]} hang={-1} r={0.085} power={4} />)}
    {/* The bar, with its shelves of bottles. */}
    <Block at={[2.75, 0.45, -2.1]} size={[3.4, 0.9, 0.55]} color="#4a2114" /><Block at={[2.75, 0.93, -2.1]} size={[3.6, 0.06, 0.72]} of="plaster" color="#cdbfa8" rough={0.3} />
    {[0, 1, 2, 3, 4].map((i) => <Block key={i} at={[1.4 + i * 0.67, 0.46, -1.81]} size={[0.52, 0.6, 0.03]} color="#5a2a1a" seed={i} />)}
    <Block at={[2.7, 2.0, -3.42]} size={[3.1, 1.5, 0.05]} color="#2a130c" />
    {[1.42, 1.86, 2.3].map((y, r) => <group key={y}><Block at={[2.7, y, -3.28]} size={[3.1, 0.045, 0.28]} color="#5a2a1a" />{Array.from({length: 13}, (_, i) => ((i * 7 + r * 3) % 5 === 0 ? null : <Bottle key={i} at={[1.3 + i * 0.23, y + 0.02, -3.26]} color={['#1f4a2c', '#5a2016', '#8a5a1c', '#22406a', '#3d5a20'][(i * 3 + r) % 5]} s={0.95 + 0.2 * ((i * 5 + r) % 3) / 3} />))}</group>)}
    <Globe at={[-0.5, 2.3, 0.1]} hang={1} r={0.13} />
    {table ? <><RoundTable at={[-0.6, 0, 0.15]} r={0.46} /><CafeChair at={[-1.35, 0, 0.1]} turn={Math.PI / 2} /><CafeChair at={[0.16, 0, 0.1]} turn={-Math.PI / 2} /></> : null}
    <RoundTable at={[1.9, 0, -0.7]} r={0.4} /><CafeChair at={[2.6, 0, -0.75]} turn={-Math.PI / 2 + 0.3} /><CafeChair at={[1.7, 0, 0.0]} turn={Math.PI + 0.2} />
    <RoundTable at={[-3.2, 0, -1.4]} r={0.4} /><CafeChair at={[-3.95, 0, -1.4]} turn={Math.PI / 2} /><CafeChair at={[-2.5, 0, -1.6]} turn={-Math.PI / 2} /><CafeChair at={[-3.2, 0, -0.65]} turn={Math.PI} />
  </>
);

// The harbor of Manila -------------------------------------------------------------------------------------------------------------

/** The gangplank, for the way up: its foot on the quay and its head on the deck. */
export const PLANK = {x: 1.25, foot: 0.1, head: -2.3, deck: 1.3};

/** The quay with a steamer. `name` is painted on the bow. */
export const Harbor: React.FC<{t: number; dusk?: boolean; plank?: boolean}> = ({t, dusk, plank = true}) => {
  const rise = Math.atan2(PLANK.deck, PLANK.foot - PLANK.head);
  const long = Math.hypot(PLANK.deck, PLANK.foot - PLANK.head);
  const rail = {of: 'plain' as const, color: '#efe9dc', ink: 0.005};
  return (
    <>
      {dusk ? <Sky top="#7c5470" low="#ff9c50" sun={[-0.5, 0.12, -1]} sunColor="#ffb060" /> : <Sky top="#3f78b8" low="#bfdcec" />}
      <Clouds t={t} items={[[-14, 6, -42, 2.2], [7, 8, -46, 2.5], [24, 5, -44, 2.1], [-34, 7, -50, 2.6], [40, 9, -50, 2.6]]} {...(dusk ? {light: '#ffc089', shade: '#8d5a72', sun: [-0.6, 0.2, 0.6] as V3} : {})} />
      <Sea at={[0, -0.9, -2.4]} t={t} {...(dusk ? {near: '#8a5a5a', far: '#b06a4c', glitter: 0.6, sunX: -14} : {})} />
      <mesh position={[0, 0, 0]}><Ground w={40} d={10} at={[0, 0, 3.2]} of="planks" color="#8a5b3c" relief={2.4} /></mesh>
      <Block at={[0, -0.5, -1.78]} size={[40, 1, 0.12]} of="crate" color="#5a3a26" ink={0} /><Block at={[0, 0.05, -1.72]} size={[40, 0.14, 0.2]} color="#6b4428" />
      {/* The ship, from the waterline up. */}
      <Block at={[3, 0.1, -4.2]} size={[26, 2.4, 3.6]} of="hull" ink={0} relief={3} /><Block at={[3, -0.75, -4.2]} size={[26.02, 0.5, 3.64]} of="hull" color="#6b2a22" ink={0} />
      <Block at={[3, 1.31, -2.42]} size={[26, 0.1, 0.12]} of="plain" color="#d9b457" ink={0} /><Block at={[3, 1.32, -4.2]} size={[26, 0.06, 3.6]} of="planks" ink={0} />
      {Array.from({length: 13}, (_, i) => <group key={i} position={[-8.4 + i * 1.75, 0.55, -2.38]}><Round rot={[Math.PI / 2, 0, 0]} r={0.15} h={0.06} color="#b88a2c" metal={0.6} rough={0.35} /><Round at={[0, 0, 0.012]} rot={[Math.PI / 2, 0, 0]} r={0.11} h={0.06} color="#ffd98a" glow="#ffc060" glowPower={dusk ? 1.5 : 0.45} /></group>)}
      <Block at={[1.2, 2.15, -4.7]} size={[17, 1.6, 2]} of="cabin" ink={0} /><Block at={[1.2, 3.0, -4.7]} size={[17.5, 0.12, 2.5]} of="plain" color="#e8dfc8" />
      {Array.from({length: 10}, (_, i) => <group key={i} position={[-6.2 + i * 1.6, 2.22, -3.69]}><Block size={[0.72, 0.72, 0.05]} of="plain" color="#8a7a5c" /><Block at={[0, 0, 0.012]} size={[0.58, 0.58, 0.05]} of="plain" color="#4a6274" rough={0.15} /></group>)}
      <Round at={[-1.6, 5.2, -4.9]} r={[0.72, 0.8]} h={4.6} color="#23262e" rough={0.6} /><Round at={[-1.6, 6.2, -4.9]} r={0.76} h={0.7} color="#a12a22" /><Round at={[4.6, 5, -4.4]} r={[0.09, 0.14]} h={9} of="wood" color="#8a5a34" /><Round at={[-8, 5, -4.4]} r={[0.09, 0.14]} h={9} of="wood" color="#8a5a34" />
      {Array.from({length: 46}, (_, i) => -9.8 + i * 0.56).filter((x) => !plank || Math.abs(x - PLANK.x) > 0.42).map((x) => <Block key={x} at={[x, 1.63, -2.45]} size={[0.035, 0.62, 0.035]} {...rail} />)}
      {(plank ? [[-9.9, PLANK.x - 0.42], [PLANK.x + 0.42, 15.6]] : [[-9.9, 15.6]]).flatMap(([a, b]) => [1.94, 1.64].map((y) => <Block key={`${a}${y}`} at={[(a + b) / 2, y, -2.45]} size={[b - a, 0.045, 0.045]} {...rail} />))}
      {plank ? (
        <group position={[PLANK.x, PLANK.deck / 2 + 0.03, (PLANK.foot + PLANK.head) / 2]} rotation={[rise, 0, 0]}>
          <Block size={[0.74, 0.05, long + 0.2]} of="crate" color="#b98a4c" /><Many of="wood" items={Array.from({length: 9}, (_, i) => ({at: [0, 0.035, (i / 8 - 0.5) * long * 0.92] as V3, size: [0.7, 0.02, 0.04] as V3, color: '#8a5a30'}))} />
          {[-1, 1].map((s) => <group key={s}><Block at={[s * 0.36, 0.55, 0]} size={[0.04, 0.045, long]} {...rail} />{[-0.46, 0, 0.46].map((k) => <Block key={k} at={[s * 0.36, 0.28, k * long]} size={[0.035, 0.55, 0.035]} {...rail} />)}</group>)}
        </group>
      ) : null}
      {[-4.4, -1.1, 3.1, 6.4].map((x) => <Bollard key={x} at={[x, 0, -1.25]} />)}
    </>
  );
};

/** Cargo on the quay, at the right of the picture. */
export const Cargo: React.FC = () => (
  <><Crate at={[3.3, 0, 0.1]} size={[0.8, 0.55, 0.6]} turn={0.15} /><Crate at={[3.45, 0.55, 0.1]} size={[0.6, 0.42, 0.5]} turn={-0.2} seed={2} /><Crate at={[4.2, 0, -0.2]} size={[0.7, 0.7, 0.6]} turn={-0.1} seed={3} /><Barrel at={[2.65, 0, -0.5]} /><Barrel at={[-2.9, 0, -0.75]} /><Barrel at={[-3.4, 0, -0.5]} /><Crate at={[-3.9, 0, 0.3]} size={[0.8, 0.6, 0.6]} turn={0.3} seed={5} /></>
);

// Print shop -----------------------------------------------------------------------------------------------------------------------

const SHOP_WINDOW: Hole = {x: 0.1, y: 1.05, w: 2.3, h: 1.5};
/** Morning sun through the back window of the shop. */
export const SHOP_SUN = {from: [2.6, 6.2, -8] as V3, to: [0, 0, 0.1] as V3, color: "#ffe9c4", power: 1.25, area: 6};

/** A press room of brick. `sheets` hang on a line along the back wall. */
export const PrintShop: React.FC<{t: number; down?: number; file?: string; sheet?: (i: number) => React.ReactNode; stack?: string}> = ({t, down = 0, file, sheet, stack}) => (
  <>
    <Room w={8.4} d={6.4} h={3.1} wall={{of: 'brick', relief: 4}} floor={{of: 'planks', color: '#6e4429', relief: 3}} base="#2f1c13" ceiling="#33221a" beams="#2a1a12" back={[SHOP_WINDOW]} fill={(o) => <Window hole={o} glass="#ffeecb" power={1.35} cols={4} rows={3} frame="#33211a" />} />
    <Drying from={[-4.1, 2.75, -2.85]} to={[-0.2, 2.62, -2.85]} n={7} file={file} t={t}>{sheet}</Drying><Drying from={[-0.2, 2.62, -2.85]} to={[4.1, 2.75, -2.85]} n={7} file={file} t={t + 2}>{sheet}</Drying>
    <Press at={[0, 0, -0.75]} down={down} sheet={stack} />
    <group position={[2.75, 0, -0.5]}><Block at={[0, 0.56, 0]} size={[1.7, 0.06, 0.8]} color="#5a3220" />{[-1, 1].flatMap((a) => [-1, 1].map((b) => <Block key={`${a}${b}`} at={[a * 0.75, 0.27, b * 0.32]} size={[0.08, 0.54, 0.08]} color="#43241a" />))}
      {[[-0.45, 0.08, 0], [0.2, 0.15, 0.05]].map(([x, h, z]) => <group key={x}><Block at={[x, 0.59 + h / 2, z]} size={[0.48, h, 0.6]} of="plain" color="#ddd0ad" />{stack ? <Photo file={stack} w={0.42} h={0.54} position={[x, 0.6 + h, z]} rotation={[-Math.PI / 2, 0, 0]} /> : null}</group>)}</group>
    <Barrel at={[-3.3, 0, -2.2]} /><Crate at={[-3.4, 0, -0.9]} size={[0.7, 0.45, 0.6]} turn={0.2} /><Globe at={[1.9, 2.35, -0.4]} hang={0.6} power={2} />
  </>
);

// San José, Manila --------------------------------------------------------------------------------------------------------------------

export const ARCADE_SUN = {from: [-7, 8, -7] as V3, to: [0, 0, -0.6] as V3, color: '#ffe6ba', power: 1.35, area: 8};

/** A covered walk with arches, and the courtyard behind it. */
export const Arcade: React.FC<{t: number}> = ({t}) => (
  <>
    <Sky top="#5f9ac4" low="#dcead8" /><Clouds t={t} items={[[-8, 9, -40, 2], [14, 11, -44, 2.4]]} />
    <Ground w={16} d={5} at={[0, 0, 1.2]} of="terracotta" relief={1.2} rough={0.7} /><Ground w={40} d={18} at={[0, -0.1, -10.3]} of="grass" relief={2} /><Ground w={1.3} d={12} at={[0.4, -0.09, -7]} of="cobbles" color="#b5a688" />
    <Wall w={17} h={3.5} thick={0.55} at={[0, 0, -1.3]} of="concrete" color="#c2bba9" relief={2} holes={[-6, -3.6, -1.2, 1.2, 3.6, 6].map((x) => ({x, y: 0, w: 1.75, h: 2.75, round: true}))} />
    {[-7.2, -4.8, -2.4, 0, 2.4, 4.8, 7.2].map((x) => <group key={x}><Block at={[x, 0.16, -1.57]} size={[0.78, 0.32, 0.7]} of="ashlar" color="#b3a98f" /><Block at={[x, 1.86, -1.57]} size={[0.76, 0.09, 0.66]} of="plain" color="#cfc6ae" /></group>)}
    <Block at={[0, 3.6, 0.6]} size={[17, 0.18, 5]} of="boards" color="#5a3a26" ink={0} />{[-6, -3, 0, 3, 6].map((x) => <Block key={x} at={[x, 3.42, 0.6]} size={[0.2, 0.22, 4.4]} color="#4a2d1c" />)}
    <Wall w={30} h={6.4} at={[0, 0, -13]} of="concrete" color="#d3cbb6" holes={[0.9, 3.7].flatMap((y) => Array.from({length: 11}, (_, i) => ({x: -13 + i * 2.6, y, w: 1, h: 1.5})))} /><Block at={[0, 3.1, -13.5]} size={[30, 6.2, 0.1]} of="plain" color="#2b1b16" ink={0} /><Block at={[0, 3.2, -12.95]} size={[30, 0.14, 0.14]} of="plain" color="#b8ae96" />
    <Block at={[0, 6.8, -12.9]} size={[31, 0.2, 2.4]} rot={[0.42, 0, 0]} of="roof" ink={0} />
    <group position={[3.9, 0, -6.5]}><Round at={[0, 0.2, 0]} r={[0.85, 0.95]} h={0.5} of="ashlar" /><Round at={[0, 0.46, 0]} r={0.74} h={0.03} color="#4a8794" rough={0.15} /><Round at={[0, 0.8, 0]} r={[0.07, 0.13]} h={0.9} of="ashlar" /><Round at={[0, 1.26, 0]} r={[0.42, 0.1]} h={0.14} of="ashlar" /></group>
    <Palm at={[-2.9, -0.1, -6.2]} h={4.4} lean={0.5} t={t} /><Palm at={[1.6, -0.1, -8.6]} h={5} lean={-0.5} seed={3} t={t} /><Tree at={[-6.5, -0.1, -9]} s={1.3} />
  </>
);

// Bagumbayan and Fort Santiago --------------------------------------------------------------------------------------------------------------

export const FIELD_SUN = {from: [-9, 7, 5] as V3, to: [0, 0, -3] as V3, color: '#ffc58a', power: 1.05, area: 11};

/** The field outside the walls of Manila, in the evening. A simplified wall, not a copy of one gate. */
export const CityWall: React.FC<{t: number}> = ({t}) => {
  const stone = {of: 'stone' as const, relief: 4};
  const teeth = (x0: number, x1: number, y: number, z: number) => Array.from({length: Math.floor((x1 - x0) / 1.15)}, (_, i) => <Block key={`${x0}${i}`} at={[x0 + 0.4 + i * 1.15, y + 0.27, z]} size={[0.66, 0.55, 0.5]} {...stone} ink={0} />);
  return (
    <>
      <Sky top="#a4636c" low="#f3ab83" /><Clouds t={t} light="#ffd0b4" shade="#b26f78" sun={[-0.6, 0.4, 0.5]} items={[[-3, 9, -40, 2.7], [-24, 8, -44, 2.2], [22, 12, -46, 2.4]]} />
      <Ground w={80} d={60} at={[0, 0, -8]} of="field" relief={2.5} /><Tufts x={[-8, 8]} z={[-8, 4]} n={1500} color="#a89a48" h={0.09} />
      <Wall w={46} h={3.3} thick={1.2} at={[-4, 0, -10.5]} {...stone} />{teeth(-27, 5, 3.3, -11)}
      <Wall w={5.4} h={4.8} thick={2} at={[6.3, 0, -9.4]} {...stone} holes={[{x: 0, y: 0, w: 1.7, h: 2.9, round: true}]} />{teeth(3.6, 9.2, 4.8, -9.9)}<Block at={[6.3, 1.5, -10.6]} size={[2, 3, 0.1]} of="boards" color="#4a3020" />
      {[-1, 1].map((s) => <Block key={s} at={[6.3 + s * 2.55, 2.4, -9.3]} size={[0.5, 4.8, 0.4]} {...stone} color="#b3aa96" />)}
      <Wall w={30} h={3.3} thick={1.2} at={[24, 0, -10.5]} {...stone} />{teeth(9.6, 26, 3.3, -11)}
      <group position={[8.2, 4.8, -10.2]}><Block at={[0, 1, 0]} size={[1.5, 2, 1.5]} {...stone} ink={0.012} /><Block at={[0, 1.2, 0.76]} size={[0.4, 0.7, 0.04]} of="plain" color="#2b1b16" /><Roof at={[0, 2, 0]} w={2} d={2} h={1} hip={0.98} of="roof" /></group>
      {/* Roofs and a dome behind the wall. */}
      <group position={[-6.5, 2.6, -19]}><Round at={[0, 1.4, 0]} r={2.1} h={2.2} of="concrete" color="#c2b79f" /><Ball at={[0, 2.5, 0]} r={2.1} squash={[1, 0.86, 1]} color="#6f8f92" /><Round at={[0, 4.6, 0]} r={0.28} h={0.7} of="concrete" /><Block at={[0, 5.5, 0]} size={[0.11, 1.2, 0.11]} of="plain" color="#3a2a20" /><Block at={[0, 5.7, 0]} size={[0.64, 0.11, 0.11]} of="plain" color="#3a2a20" /></group>
      {[[-14, 5], [-0.5, 4.4], [12.5, 5.2]].map(([x, w], i) => <group key={x} position={[x, 2.4, -16 - i]}><Block at={[0, 0.9, 0]} size={[w, 1.8, 3]} of="concrete" ink={0} /><Roof at={[0, 1.8, 0]} w={w + 0.5} d={3.6} h={1.5} hip={0.9} of="roof" /></group>)}
    </>
  );
};

/** The gate of a fort at night, with two torches. */
export const Gate: React.FC<{t: number}> = ({t}) => (
  <>
    <Sky top="#141c3c" low="#39406a" /><Ground w={20} d={16} of="cobbles" color="#8b8170" relief={4} />
    <Wall w={14} h={5} thick={1.4} at={[0, 0, -2.2]} of="stone" relief={5} color="#a0947d" holes={[{x: 0, y: 0, w: 1.9, h: 2.75, round: true}]} />
    <Wall w={3.3} h={3.9} thick={0.3} at={[0, 0, -1.95]} of="ashlar" relief={3} holes={[{x: 0, y: 0, w: 1.9, h: 2.75, round: true}]} />
    {[-1, 1].map((s) => <group key={s}><Block at={[s * 1.45, 1.9, -1.85]} size={[0.36, 3.8, 0.3]} of="ashlar" color="#c4b693" /><Block at={[s * 1.45, 0.2, -1.82]} size={[0.52, 0.4, 0.42]} of="ashlar" /><Block at={[s * 1.45, 3.75, -1.82]} size={[0.52, 0.2, 0.42]} of="ashlar" /></group>)}
    <Block at={[0, 3.98, -1.82]} size={[3.7, 0.22, 0.5]} of="ashlar" /><Roof at={[0, 4.08, -1.95]} w={3.6} d={0.5} h={0.9} hip={1.7} of="ashlar" /><Block at={[0, 3.3, -1.82]} size={[0.5, 0.56, 0.1]} of="ashlar" color="#c9bb97" />
    <Ground w={2} d={8} at={[0, 0.005, -6]} of="cobbles" color="#4a443c" />{[-1, 1].map((s) => <Block key={s} at={[s * 1.05, 1.5, -6]} size={[0.1, 3, 5]} of="stone" color="#4a443c" ink={0} />)}
    <group position={[0, 2.15, -2.9]}>{[-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].map((x) => <Round key={x} at={[x, 0.05, 0]} r={0.022} h={1.2 - Math.abs(x) * 0.5} color="#22242c" metal={0.5} />)}<Round at={[0, -0.3, 0]} r={0.022} h={1.9} rot={[0, 0, Math.PI / 2]} color="#22242c" /></group>
    {[-1, 1].map((s) => <group key={s} position={[s * 2.05, 1.9, -1.95]}><Round at={[0, -0.18, 0.04]} r={[0.045, 0.025]} h={0.5} rot={[0.3, 0, 0]} of="wood" /><mesh position={[0, 0.16 + 0.02 * flicker(t, s), 0.12]} scale={[1, 1.9 * flicker(t, s), 1]}><sphereGeometry args={[0.07, 14, 12]} /><meshBasicMaterial color={[8, 3.8, 1.1]} toneMapped={false} /></mesh></group>)}
  </>
);
export const GATE_BULBS = (t: number) => [-1, 1].map((s) => ({at: [s * 2.05, 2.15, -1.6] as V3, color: '#ff9a44', power: 1.25 * flicker(t, s * 2), reach: 1.25, shadow: s > 0}));

// Country ------------------------------------------------------------------------------------------------------------------------------

export const COUNTRY_SUN = {from: [7, 8, 4] as V3, to: [0, 0, -1] as V3, color: '#ffe2ac', power: 1.15, area: 9};

/** Open land with hills far away. */
export const Country: React.FC<{t: number; ground?: 'grass' | 'earth' | 'field'; children?: React.ReactNode}> = ({t, ground = 'grass', children}) => (
  <>
    <Sky top="#4a90c8" low="#cfe6e4" /><Clouds t={t} items={[[-18, 9, -50, 2.6], [5, 11, -54, 3], [28, 8, -50, 2.4], [-42, 12, -60, 3]]} />
    <Hills z={-38} h={9} color="#5d8a55" /><Hills z={-30} h={4.5} color="#6f9a4c" seed={4} />
    <Ground w={120} d={60} at={[0, 0, -10]} of={ground} relief={2.5} />{children}
  </>
);

/** A house with a stone ground floor and a wooden upper floor with shell windows. */
export const StoneHouse: React.FC<{at: V3; turn?: number}> = ({at, turn = 0}) => {
  const holes: Hole[] = [-2.2, 0, 2.2].map((x) => ({x, y: 0.55, w: 1.5, h: 1.1}));
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Wall w={7} h={2.2} thick={0.3} at={[0, 0, 2]} of="ashlar" relief={3} holes={[{x: 0.2, y: 0, w: 1.3, h: 1.9, round: true}, {x: -2.2, y: 0.8, w: 0.8, h: 0.7}, {x: 2.4, y: 0.8, w: 0.8, h: 0.7}]} />
      {[-1, 1].map((s) => <Wall key={s} w={4} h={2.2} thick={0.3} at={[s * 3.5, 0, 0]} rot={[0, (s * Math.PI) / 2, 0]} of="ashlar" relief={3} />)}<Block at={[0, 1.1, 0.8]} size={[6.4, 2.1, 0.1]} of="plain" color="#22150f" ink={0} />
      <Block at={[0, 2.28, 0.1]} size={[7.5, 0.18, 4.5]} color="#5a3826" />
      <Wall w={7.3} h={2} thick={0.14} at={[0, 2.36, 2.15]} of="boards" color="#8d6246" holes={holes}>
        {holes.map((o) => <group key={o.x} position={[o.x, o.y + o.h / 2, -0.06]}><Block size={[o.w, o.h, 0.04]} of="plain" color="#f3e2b4" glow="#ffdf9c" glowPower={0.35} />{Array.from({length: 5}, (_, i) => <Block key={i} at={[((i + 1) / 6 - 0.5) * o.w, 0, 0.03]} size={[0.03, o.h, 0.03]} color="#6b4428" ink={0} />)}{[-1, 0, 1].map((k) => <Block key={k} at={[0, k * 0.28, 0.03]} size={[o.w, 0.03, 0.03]} color="#6b4428" ink={0} />)}<Block at={[0, -0.6, 0.1]} size={[o.w + 0.2, 0.06, 0.2]} color="#5a3826" /></group>)}
        <Many of="wood" items={Array.from({length: 34}, (_, i) => ({at: [-3.55 + i * 0.215, 0.24, 0.05] as V3, size: [0.05, 0.44, 0.05] as V3, color: '#5a3826'}))} />
      </Wall>
      {[-1, 1].map((s) => <Wall key={s} w={4.2} h={2} thick={0.14} at={[s * 3.65, 2.36, 0.05]} rot={[0, (s * Math.PI) / 2, 0]} of="boards" color="#8d6246" />)}
      <Roof at={[0, 4.3, 0.05]} w={8.6} d={5.8} h={2.1} hip={2.4} of="roof" relief={4} />
    </group>
  );
};

/** A low fence of bamboo along x, with a gap for the gate. */
export const Fence: React.FC<{z: number; from: number; to: number; gap?: [number, number]}> = ({z, from, to, gap}) => {
  const bits: [number, number][] = gap ? [[from, gap[0]], [gap[1], to]] : [[from, to]];
  return <>{bits.map(([a, b]) => <group key={a}>{[0.28, 0.56].map((y) => <Round key={y} at={[(a + b) / 2, y, z]} r={0.032} h={b - a} rot={[0, 0, Math.PI / 2]} of="trunk" color="#b99a58" />)}{Array.from({length: Math.round((b - a) / 0.5) + 1}, (_, i, all = Math.round((b - a) / 0.5)) => <Round key={i} at={[a + (i / all) * (b - a), 0.38, z]} r={0.04} h={0.8} of="trunk" color="#a3814f" />)}</group>)}</>;
};

export const BEACH_SUN = {from: [-6, 8, 5] as V3, to: [0, 0, -0.5] as V3, color: '#fff0cc', power: 1.15, area: 9};
export const EVENING_SUN = {from: [3.4, 2.5, -9] as V3, to: [0, 0.3, 0] as V3, color: '#ffb061', power: 1.5, area: 9};

/** The shore at Dapitan. `evening` puts a low sun over the water. */
export const Shore: React.FC<{t: number; evening?: boolean; grass?: boolean; children?: React.ReactNode}> = ({t, evening, grass, children}) => (
  <>
    {evening ? <Sky top="#d69a72" low="#ffc98c" sun={[0.36, 0.17, -1]} sunColor="#ffd08a" sunSize={0.075} /> : <Sky top="#3f8ac8" low="#cbe6ee" />}
    <Clouds t={t} items={[[-14, 8, -52, 2.6], [8, 10, -56, 3], [30, 7, -52, 2.3], [-36, 10, -58, 2.8]]} {...(evening ? {light: '#ffe0b4', shade: '#d08a6c', sun: [0.5, 0.2, 0.4] as V3} : {})} />
    <Sea at={[0, -0.12, -3.2]} d={70} t={t} {...(evening ? {near: '#3d8a94', far: '#c98a5c', glitter: 1.1, sunX: 8} : {near: '#2fa0b0', far: '#1a6a98'})} />
    <group position={[0, -0.2, -22]}><Hills z={-22} h={5} color={evening ? '#8a6a72' : '#4f8f68'} seed={2} /></group>
    <Ground w={60} d={2.6} at={[0, -0.06, -3.2]} of="sand" /><Ground w={60} d={14} at={[0, 0, 4.4]} of={grass ? 'grass' : 'sand'} relief={2.5} />
    <Many shape="ball" color="#ffffff" shadow={false} glow="#ffffff" glowPower={evening ? 0.1 : 0.3} items={Array.from({length: 70}, (_, i) => ({at: [-17 + i * 0.5, -0.05, -4.5 + 0.12 * Math.sin(i * 1.3 + t * 0.9)] as V3, size: [0.62, 0.03, 0.12 + 0.06 * Math.sin(i * 2.1 + t)] as V3}))} />
    {grass ? <Tufts x={[-7, 7]} z={[-2.4, 3.2]} n={1300} color="#7f9a45" /> : null}
    {children}
  </>
);

// Rooms -------------------------------------------------------------------------------------------------------------------------------

/** A city at night outside a window, with snow if asked. Put it inside <Window>. */
export const NightView: React.FC<{w: number; h: number; t?: number; snow?: boolean; moon?: boolean}> = ({w, h, t = 0, snow, moon}) => (
  <group position={[0, 0, -0.232]}>
    {[[-0.36, 0.42], [-0.1, 0.56], [0.2, 0.4], [0.42, 0.62]].map(([x, k]) => <group key={x} position={[x * w, 0, 0]}><mesh position={[0, (k * h) / 2, 0]}><planeGeometry args={[w * 0.24, k * h]} /><meshBasicMaterial color="#141a33" /></mesh><mesh position={[0, k * h, 0.001]} rotation={[0, 0, Math.PI / 4]}><planeGeometry args={[w * 0.17, w * 0.17]} /><meshBasicMaterial color="#141a33" /></mesh><mesh position={[0, k * h * 0.7, 0.002]}><planeGeometry args={[w * 0.05, w * 0.07]} /><meshBasicMaterial color={[2.6, 1.6, 0.5]} toneMapped={false} /></mesh></group>)}
    {moon ? <mesh position={[w * 0.18, h * 0.76, 0]}><circleGeometry args={[w * 0.1, 32]} /><meshBasicMaterial color={[2.4, 2.3, 2]} toneMapped={false} /></mesh> : null}
    {snow ? Array.from({length: 36}, (_, i) => <mesh key={i} position={[(((i * 0.7549) % 1) - 0.5 + 0.02 * Math.sin(t + i)) * w, h * (1 - ((i * 0.5698 + t * (0.06 + 0.03 * (i % 3))) % 1)), 0.006]}><circleGeometry args={[0.008 + 0.004 * (i % 3), 8]} /><meshBasicMaterial color="#dfe8f5" /></mesh>) : null}
  </group>
);

const HOME_WINDOW: Hole = {x: -0.2, y: 1.0, w: 1.5, h: 1.2};
/** The family's house in Calamba at night. */
export const NightRoom: React.FC<{t: number}> = ({t}) => (
  <>
    <Room w={6.6} d={5} h={2.9} wall={{of: 'boards', color: '#7d5236', relief: 3}} floor={{of: 'planks', color: '#6b4228', relief: 3}} base="#2f1c13" beams="#33200f" ceiling="#3d281a" back={[HOME_WINDOW]} right={[{x: 0.6, y: 0, w: 1, h: 2.1}]}
      fill={(o, side) => (side === 'back' ? <Window hole={o} glass="#2b3f86" power={0.5} cols={3} rows={3}><NightView w={o.w} h={o.h} moon /></Window> : <group position={[o.x, 0, 0]}><Block at={[0, 1.05, -0.2]} size={[1, 2.1, 0.06]} of="boards" color="#4a2d1c" /></group>)} />
    <Picture at={[-2.2, 1.75, -2.46]} w={0.6} h={0.44} fill="#6f7d52" /><Block at={[1.75, 1.8, -2.45]} size={[0.09, 0.62, 0.05]} color="#6d4f1c" /><Block at={[1.75, 1.92, -2.45]} size={[0.4, 0.09, 0.05]} color="#6d4f1c" />
    <Bookcase at={[-2.5, 0, -2.25]} w={1.2} rows={3} color="#4a2d1c" seed={4} /><group position={[2.4, 0, -1.9]}><Block at={[0, 0.35, 0]} size={[1.1, 0.7, 0.55]} of="boards" color="#5a3826" /><Candle at={[0.1, 0.7, 0]} t={t} h={0.14} seed={5} size={0.8} /></group>
    <Round at={[-2.6, 0.22, 0.2]} r={[0.2, 0.14]} h={0.44} color="#8a4a30" />
  </>
);

const TALL: Hole[] = [-1.5, 1.5].map((x) => ({x, y: 0.35, w: 1.2, h: 2.2}));
export const PALACE_SUN = {from: [-3, 7, -9] as V3, to: [0.4, 0, 0] as V3, color: '#ffe6b8', power: 1.5, area: 7};

/** An office of the colonial government: tall windows, tiles, dark wood. */
export const Palace: React.FC<{wall?: string; curtain?: string; children?: React.ReactNode}> = ({wall = '#b08a52', curtain = '#7a2430', children}) => (
  <>
    <Room w={8} d={6} h={3.4} wall={{of: 'wallpaper', color: wall, second: tint(wall, -0.16)}} floor={{of: 'tiles', color: '#d2c3a0', second: '#8a6a4c', rough: 0.35, relief: 0.4}} panel="#54301f" base="#33190f" ceiling="#6b4a34" beams="#4a2a1a" back={TALL} fill={(o) => <><Window hole={o} glass="#ffe9c0" power={1.15} cols={2} rows={4} /><Curtains hole={o} color={curtain} /></>} />
    {children}
  </>
);

/** A quiet room with one window in the back wall: for studying, meeting and writing. */
export const Study: React.FC<{wall?: Skin; panel?: string; floor?: string; curtain?: string; window?: Hole; night?: React.ReactNode; glass?: string; power?: number; children?: React.ReactNode}> = ({wall = {of: 'wallpaper'}, panel = '#5a3826', floor = '#74492c', curtain, window = {x: 0, y: 1.0, w: 1.6, h: 1.5}, night, glass = '#ffe9c0', power = 1.2, children}) => (
  <>
    <Room w={7.4} d={5.6} h={3} wall={wall} floor={{of: 'planks', color: floor, relief: 2.6}} panel={panel} base="#2f1c13" ceiling="#4d382a" beams="#3a2416" back={[window]} fill={(o) => <><Window hole={o} glass={night ? '#22336e' : glass} power={night ? 0.5 : power}>{night}</Window>{curtain ? <Curtains hole={o} color={curtain} /> : null}</>} />
    {children}
  </>
);

/** A public classroom of today. The board is on the left, the windows on the right. */
export const SCHOOL_SUN = {from: [9, 6.5, -3] as V3, to: [0, 0, 0] as V3, color: '#fff2d4', power: 1.5, area: 7};
export const School: React.FC = () => (
  <>
    <Room w={8.6} d={7} h={3} wall={{of: 'concrete', color: '#d2d2c2'}} floor={{of: 'tiles', color: '#cfc8b6', second: '#b3ab98', rough: 0.4, relief: 0.5}} base="#2f5a44" ceiling="#8a8a80" right={[-2, 0.1, 2.2].map((x) => ({x, y: 1, w: 1.7, h: 1.45}))} back={[{x: 2.4, y: 1, w: 2.2, h: 1.45}]} fill={(o) => <Window hole={o} glass="#eef8ff" power={1.3} cols={3} rows={4} frame="#7d8a86" />} />
    {/* The green band that many public schools paint on the lower wall. */}
    <Block at={[0, 0.5, -3.49]} size={[8.6, 1, 0.02]} of="concrete" color="#3f7f5c" ink={0} /><Block at={[-4.29, 0.5, 0]} size={[0.02, 1, 7]} of="concrete" color="#3f7f5c" ink={0} /><Block at={[4.29, 0.5, 0]} size={[0.02, 1, 7]} of="concrete" color="#3f7f5c" ink={0} />
  </>
);

const flagOfThePhilippines = () => paint('ph', 600, 300, (c) => {
  c.fillStyle = '#0038a8'; c.fillRect(0, 0, 600, 150);
  c.fillStyle = '#ce1126'; c.fillRect(0, 150, 600, 150);
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(260, 150); c.lineTo(0, 300); c.fill();
  c.fillStyle = '#fcd116'; c.beginPath(); c.arc(87, 150, 26, 0, 7); c.fill();
  for (let i = 0; i < 8; i++) { c.save(); c.translate(87, 150); c.rotate((i * Math.PI) / 4); c.fillRect(-4, -52, 8, 24); c.restore(); }
  for (const [x, y] of [[26, 48], [26, 252], [222, 150]]) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2; const r = k % 2 ? 6 : 15; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.fill(); }
});

/** A plaza with a pedestal and flags. The statue goes on top, at [0, 1.35, -2.2]. */
export const Plaza: React.FC<{t: number}> = ({t}) => (
  <>
    <Sky top="#3f86c4" low="#d4e8ee" /><Clouds t={t} items={[[-16, 10, -50, 2.6], [12, 12, -54, 3], [34, 9, -50, 2.4]]} />
    <Ground w={60} d={30} at={[0, 0, -2]} of="tiles" color="#cfc6b2" second="#b8ad96" relief={0.6} /><Ground w={80} d={30} at={[0, -0.02, -24]} of="grass" />
    {[-9, -6.2, -3.6, 3.6, 6.2, 9].map((x, i) => <Tree key={x} at={[x, 0, -9 - (i % 2) * 1.6]} s={1.5 + (i % 3) * 0.2} seed={i} color={i % 2 ? '#4f7a3c' : '#5f8a44'} />)}
    <Block at={[0, 0.1, -2.2]} size={[3.6, 0.2, 2.6]} of="ashlar" color="#b5aa94" /><Block at={[0, 0.28, -2.2]} size={[2.7, 0.18, 1.9]} of="ashlar" color="#c2b7a0" /><Block at={[0, 0.82, -2.2]} size={[1.25, 0.95, 1.05]} of="ashlar" color="#d6ccb5" /><Block at={[0, 1.32, -2.2]} size={[1.45, 0.1, 1.2]} of="ashlar" color="#c2b7a0" />
    <Block at={[0, 2.5, -2.75]} size={[0.75, 2.6, 0.2]} of="ashlar" color="#b5aa94" /><Roof at={[0, 3.8, -2.75]} w={0.75} d={0.2} h={0.5} hip={0.36} of="ashlar" color="#b5aa94" />
    {[-2.9, 2.9].map((x) => <Banner key={x} at={[x, 0, -3.1]} t={t + x} h={4.2} w={1.5} tall={0.78} color="#0038a8" map={flagOfThePhilippines()} />)}
  </>
);
