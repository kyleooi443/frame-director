import {useMemo} from 'react';
import {} from 'remotion';
import {AdditiveBlending, LatheGeometry, NormalBlending, Vector2} from 'three';
import {Book} from '../characters/held';
import {INK, Line} from '../characters/ink';
import {blinks, idle, SIT} from '../characters/motions';
import {Pupil, PupilGirl, Student1, Student2} from '../characters/People';
import {Rizal} from '../characters/Rizal';
import {Cutout, Photo} from '../look/Drawing';
import {Blackboard, Bookcase, Books, Bottle, Cone, flicker, Glass, Globe, Hut, paint, Palm, Paper, Roof, RoundTable, Rug, Table, Tree, Tufts} from '../look/props';
import {Ball, Block, Ground, Of, Round, Wall, World, type V3} from '../look/World';
import {Ticket} from './graphics';
import {Name, Tag} from './papers';
import {BLUE, Illustration, pick, ramp, RED, Text, useShot} from './parts';
import {BEACH_SUN, Cafe, CAFE_BULBS, Country, COUNTRY_SUN, Room, Shore, Study} from './sets';
import {pageOfText} from './worlds2';

// Solid scenes that replace flat graphics: the title, the café table, the lamp, the land in Talisay and Act V.

/** The team sends the section name; the script says "[Your Section]". */
const SECTION = '[Section]';

/** O1: the title, in Rizal's study. */
export const Title: React.FC = () => {
  const {t} = useShot();
  const cream = '#fff3d6';
  return (
    <World
      path={[{p: [-1.9, 1.35, 3.5], look: [-0.5, 1.2, -0.6]}, {p: [-0.5, 1.2, 2.9], look: [-0.2, 1.1, -0.6]}]} focus={[0.75, 1, 0]} lens={{haze: 0.08, blur: 0.02}} sun={{from: [4.6, 6, -8], to: [0.6, 0, 0.2], color: '#ffe0a8', power: 1.5, area: 6}} sky={['#c8b8a8', '#6a4630', 0.4]} dust="#ffdca0"
      over={(
        <>
          <linearGradient id="left" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#12060a" stopOpacity="0.78" /><stop offset="1" stopColor="#12060a" stopOpacity="0" /></linearGradient><rect width={1250} height={1080} fill="url(#left)" />
          <Text x={130} y={400} size={74} anchor="start" color={cream} opacity={ramp(t, 0, 0.5)}>The</Text>
          <Text x={122} y={540} size={158} anchor="start" color={cream} weight={700} opacity={ramp(t, 0.15, 0.65)}>Accidental</Text>
          <Text x={122} y={695} size={158} anchor="start" color={cream} weight={700} opacity={ramp(t, 0.3, 0.8)}>Radical</Text>
          <rect x={130} y={738} width={820 * ramp(t, 0.6, 1.3)} height={10} fill="#e2b02c" />
          <Text x={130} y={828} size={42} anchor="start" color={cream} opacity={ramp(t, 0.9, 1.3)}>{`GEd 103 / BSCS ${SECTION}`}</Text><Text x={130} y={888} size={42} anchor="start" color={cream} opacity={ramp(t, 1, 1.4)}>AY 2026–2027</Text>
        </>
      )}
    >
      <Study curtain="#46604e" window={{x: 2.1, y: 0.95, w: 1.5, h: 1.6}} power={1.15}>{[-2.5, -0.45].map((x, i) => <Bookcase key={x} at={[x, 0, -2.55]} w={1.95} rows={6} seed={i * 4 + 2} />)}<Rug at={[0.4, 0, 0]} w={3.6} d={2.2} /><Table at={[-0.75, 0, -1.2]} w={1.3} h={0.62} /><Books at={[-1.1, 0.62, -1.2]} n={4} seed={3} /><Paper at={[-0.6, 0.623, -1.1]} /></Study>
      <Cutout who={Rizal} view="front" position={[0.75, 0, 0]} pose={{...idle(t), blink: blinks(t, 1.6)}} />
    </World>
  );
};

const cardFace = () => paint('face', 180, 260, (c) => { c.fillStyle = '#f2e8d0'; c.fillRect(0, 0, 180, 260); c.strokeStyle = '#2a1a12'; c.lineWidth = 8; c.strokeRect(4, 4, 172, 252); c.fillStyle = RED; for (const [x, y, s] of [[90, 130, 46], [32, 40, 16], [148, 220, 16]]) { c.beginPath(); c.moveTo(x, y - s * 1.3); c.lineTo(x + s, y); c.lineTo(x, y + s * 1.3); c.lineTo(x - s, y); c.fill(); } });
const cardBack = () => paint('back', 180, 260, (c) => { c.fillStyle = '#7a2a2e'; c.fillRect(0, 0, 180, 260); c.strokeStyle = '#e0b878'; c.lineWidth = 6; c.strokeRect(16, 16, 148, 228); c.beginPath(); for (let i = -6; i < 12; i++) { c.moveTo(16 + i * 24, 16); c.lineTo(16 + i * 24 + 148, 244); c.moveTo(164 - i * 24, 16); c.lineTo(16 - i * 24, 244); } c.lineWidth = 2; c.stroke(); });
const PlayingCard: React.FC<{at: V3; turn: number; back?: boolean}> = ({at, turn, back}) => <mesh position={at} rotation={[-Math.PI / 2, 0, turn]} castShadow receiveShadow><planeGeometry args={[0.09, 0.13]} /><meshStandardMaterial map={back ? cardBack() : cardFace()} roughness={0.7} /></mesh>;

/** 2.3: cards, coins and glasses. The players stay in shadow, so no real person is shown gambling. */
export const CafeTable: React.FC = () => {
  const {t, dur} = useShot();
  const argue = (p: number) => Math.sin(t * 4 + p);
  return (
    <World
      path={[{p: [-0.85, 1.75, 1.5], look: [-0.58, 0.45, 0.08]}, {at: 0.55, p: [-0.5, 1.2, 1.4], look: [-0.58, 0.6, 0.05]}, {p: [0.25, 1.35, 2.7], look: [-0.5, 0.85, -0.2]}]} focus={[-0.6, 0.52, 0.2]} lens={{blur: 0.016, vignette: 0.72}}
      bulbs={CAFE_BULBS(t)} sky={['#b88a7c', '#6a3a2c', 0.46]} place="Madrid" dust="#ffc880"
    >
      <Cafe table={false} /><RoundTable at={[-0.6, 0, 0.15]} r={0.52} />
      {[0, 1, 2, 3].map((i) => <PlayingCard key={i} at={[-0.72 + i * 0.05, 0.508 + i * 0.002, 0.24 + 0.008 * Math.abs(i - 1.5)]} turn={0.36 - i * 0.24} />)}
      {([[-0.93, 0.1, 0.5], [-0.35, -0.12, -0.4], [-0.26, 0.2, 1.1], [-0.6, -0.16, 0.1]] as const).map(([x, z, a]) => <PlayingCard key={x} at={[x, 0.508, z]} turn={a} back />)}
      {Array.from({length: 26}, (_, i) => { const k = ramp(t, (dur * 0.55 * i) / 26, (dur * 0.55 * i) / 26 + 0.22); const pile = i % 3; return k ? <Round key={i} at={[-0.5 + 0.05 * pile + 0.016 * (pick(i) - 0.5), 0.51 + 0.0075 * Math.floor(i / 3) + 0.5 * (1 - k), 0.1 + 0.05 * (pile % 2) + 0.016 * (pick(i + 9) - 0.5)]} r={0.023} h={0.007} sides={20} color="#f0bd3c" metal={0.12} rough={0.35} /> : null; })}
      <Glass at={[-0.88, 0.505, -0.08]} /><Glass at={[-0.22, 0.505, 0.02]} /><Glass at={[-0.72, 0.505, -0.2]} /><Bottle at={[-0.5, 0.505, -0.22]} color="#5a2016" s={0.8} />
      {([[Student1, 'side', true, -1.42, 0.12, 0], [Student2, 'side', false, 0.22, 0.12, 2], [Student2, 'front', false, -0.95, -0.75, 1], [Student1, 'front', false, -0.2, -0.75, 3]] as const).map(([who, view, flip, x, z, p], i) => (
        <Cutout key={i} who={who} view={view} flip={flip} tone="#6a4a40" sharpness={1} position={[x, 0, z]} pose={{...(view === 'side' ? SIT : {}), armL: [52 + 16 * argue(p), 46 + 10 * argue(p + 1)], armR: [34 - 12 * argue(p + 2), 52], head: 4 * argue(p * 2)}} />
      ))}
    </World>
  );
};

const lathe = (points: [number, number][]) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), 48);

/** 3.9: the lamp of El filibusterismo. Its flame sinks and goes out, because the plot fails. */
export const Lamp: React.FC = () => {
  const {t, dur} = useShot();
  const life = 1 - ramp(t, dur * 0.5, dur * 0.82);
  const smoke = ramp(t, dur * 0.78, dur * 0.9);
  const f = flicker(t * 1.4);
  const [tank, glass] = useMemo(() => [
    lathe([[0, 0], [0.17, 0], [0.17, 0.02], [0.07, 0.07], [0.045, 0.12], [0.06, 0.15], [0.15, 0.19], [0.185, 0.26], [0.17, 0.33], [0.1, 0.38], [0.062, 0.4], [0.06, 0.43], [0.075, 0.44], [0.075, 0.46], [0, 0.46]]),
    lathe([[0.055, 0.45], [0.085, 0.52], [0.095, 0.58], [0.075, 0.68], [0.048, 0.78], [0.045, 0.9], [0.05, 0.92]]),
  ], []);
  return (
    <World
      path={[{p: [-1.35, 1.1, 2.1], look: [0.05, 0.48, 0]}, {p: [0.4, 0.75, 1.5], look: [0, 0.52, 0]}]} focus={[0, 0.5, 0.1]} lens={{blur: 0.02, vignette: 0.7, bloom: 0.2}}
      bulbs={[{at: [0, 0.62, 0.02], color: '#ffb266', power: 0.62 * f * Math.max(0.001, life), reach: 1.1}, {at: [1.2, 1.6, 1.4], color: '#9fb4ee', power: 0.8, reach: 1.5}]} sky={['#7a84b8', '#4a3a38', 0.34]} dust="#ffc87a"
    >
      <Wall w={8} h={4} at={[0, -1.2, -1.9]} of="damask" color="#5a2420" /><Ground w={4.6} d={2.2} at={[0, 0, 0.1]} of="planks" color="#6a3c24" relief={3} /><Rug at={[0, -0.004, 0]} w={1.5} d={0.8} color="#4a2350" />
      <mesh geometry={tank} castShadow receiveShadow><Of color="#c9952f" metal={0.3} rough={0.3} both /></mesh>
      {/* Stones around the belly of the lamp, like the seeds of a pomegranate. */}
      {Array.from({length: 14}, (_, i) => <Ball key={i} at={[0.186 * Math.cos((i / 14) * 2 * Math.PI), 0.26, 0.186 * Math.sin((i / 14) * 2 * Math.PI)]} r={0.016} color="#b3202a" rough={0.2} glow="#b3202a" glowPower={0.25} />)}
      <mesh geometry={glass} renderOrder={3}><meshBasicMaterial color="#fff0d0" transparent opacity={0.1} side={2} depthWrite={false} /></mesh>
      {life > 0.02 ? <mesh position={[0.003 * Math.sin(t * 9), 0.47 + 0.075 * life * f, 0]} scale={[0.5 + 0.5 * life, 2.6 * life * f, 0.5 + 0.5 * life]}><sphereGeometry args={[0.032, 16, 12]} /><meshBasicMaterial color={[3.2, 1.7, 0.55]} toneMapped={false} /></mesh> : null}
      {smoke ? Array.from({length: 22}, (_, i) => { const k = (i / 22 + t * 0.22) % 1; return <mesh key={i} position={[0.05 * k * Math.sin(k * 7 + t * 1.2), 0.6 + 0.75 * k, 0.02 * Math.cos(k * 6)]} scale={0.014 + 0.05 * k} renderOrder={5}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#b9b2b0" transparent opacity={0.1 * smoke * (1 - k)} depthWrite={false} blending={NormalBlending} /></mesh>; }) : null}
      <group position={[-0.95, 0, -0.35]}><Books at={[0, 0, 0]} n={4} seed={4} /></group><Paper at={[0.55, 0.004, 0.35]} rot={[-Math.PI / 2, 0, 0.3]} />
    </World>
  );
};

/** 4.3: the ticket, then the land in Talisay from above while its buildings go up. */
export const LotteryAndLand: React.FC = () => {
  const {t, dur} = useShot();
  const cut = 0.66;
  const pop = (i: number) => { const k = ramp(t, dur * (cut + 0.06) + i * 0.3, dur * (cut + 0.06) + i * 0.3 + 0.35); return k * (1 + 0.14 * Math.sin(k * Math.PI)); };
  if (t < dur * cut) return <Ticket />;
  return (
    <World
      path={[{at: cut, p: [-7, 6.6, 12], look: [0, 0.6, -1.5]}, {at: 1, p: [-1.6, 4.4, 10], look: [0.2, 0.8, -0.8]}]} focus={[0, 0.8, 0]} lens={{blur: 0.008}} sun={{...BEACH_SUN, area: 12}} sky={['#cfe4f0', '#8a8a58', 0.5]} place="Talisay, Dapitan" dust={false}
      over={(on) => <>{([['Clinic', -2.6, -0.2, 0], ['School', 0.35, -0.9, 1], ['Waterworks', 3.0, 0.1, 2]] as const).map(([name, x, z, i]) => <Name key={name} on={on} at={[x, 0, z]} high={[2.3, 2.6, 1.35][i]} from={dur * (cut + 0.08) + i * 0.3}>{name}</Name>)}<Tag x={960} y={880} at={dur * (cut + 0.04)}>16 hectares</Tag></>}
    >
      <Shore t={t} grass><Palm at={[-5, 0, -2.2]} h={4.2} t={t} /><Palm at={[1.9, 0, -2.4]} h={4.6} lean={-0.5} seed={3} t={t} /><Palm at={[5.6, 0, -1.6]} h={4.4} seed={5} t={t} /><Tree at={[5.4, 0, 1.5]} s={1.2} /><Tree at={[-5.6, 0, 1.4]} s={1.1} seed={3} /></Shore>
      {pop(0) ? <group position={[-2.6, 0, -0.2]} scale={pop(0)}><Hut at={[0, 0, 0]} turn={0.3} s={0.5} /></group> : null}
      {pop(1) ? <group position={[0.35, 0, -0.9]} scale={pop(1)}><Hut at={[0, 0, 0]} turn={-0.1} s={0.56} w={4} /></group> : null}
      {pop(2) ? (
        <group position={[3.0, 0, 0.1]} scale={pop(2)}>
          <Block at={[0, 0.4, 0]} size={[1.2, 0.8, 0.9]} of="stone" relief={4} ink={0.01} /><Block at={[0, 0.81, 0]} size={[1.0, 0.02, 0.7]} of="plain" color="#4a9ab0" rough={0.1} />
          <Round at={[1.25, 1.05, -0.5]} r={0.07} h={2.2} rot={[0.35, 0, -1.2]} of="trunk" color="#b99a58" />{[0.8, 1.7].map((x) => <Round key={x} at={[x, 0.55, -0.35 - (x - 0.8) * 0.35]} r={0.05} h={1.1 + (x - 0.8) * 0.3} of="trunk" color="#a3814f" />)}
        </group>
      ) : null}
      <Tufts x={[-6, 6]} z={[3, 6]} n={900} color="#7f9a45" h={0.16} />
    </World>
  );
};

// Act V ------------------------------------------------------------------------------------------------------------

/** A small public school of the Spanish time, closed with a chain and a lock. It faces +z. */
const ClosedSchool: React.FC<{at: V3}> = ({at}) => (
  <group position={at}>
    <Wall w={4.2} h={2.1} thick={0.25} at={[0, 0, 1.2]} of="ashlar" relief={3} holes={[{x: 0, y: 0, w: 0.95, h: 1.55, round: true}, {x: -1.35, y: 0.75, w: 0.7, h: 0.8}, {x: 1.35, y: 0.75, w: 0.7, h: 0.8}]} />
    {[-1, 1].map((s) => <Wall key={s} w={2.4} h={2.1} thick={0.25} at={[s * 2.1, 0, 0]} rot={[0, (s * Math.PI) / 2, 0]} of="ashlar" relief={3} />)}
    <Block at={[0, 0.8, 1.08]} size={[1, 1.6, 0.07]} of="boards" color="#5b3a24" />{[-1.35, 1.35].map((x) => <group key={x}><Block at={[x, 1.15, 1.04]} size={[0.72, 0.82, 0.05]} of="plain" color="#22150f" />{[-0.2, 0.2].map((b) => <Block key={b} at={[x, 1.15 + b, 1.24]} size={[0.9, 0.12, 0.04]} of="crate" rot={[0, 0, b]} />)}</group>)}
    {[-1, 1].map((s) => <group key={s} position={[0, 0.85, 1.28]} rotation={[0, 0, s * 0.6]}>{Array.from({length: 12}, (_, i) => <mesh key={i} position={[(i - 5.5) * 0.095, 0, 0.01 * s]} rotation={[i % 2 ? Math.PI / 2 : 0, 0, 0]} castShadow><torusGeometry args={[0.052, 0.016, 8, 16]} /><Of color="#8d9098" metal={0.5} rough={0.35} /></mesh>)}</group>)}
    <Block at={[0, 0.8, 1.34]} size={[0.22, 0.2, 0.09]} of="plain" color="#c9a23c" metal={0.5} rough={0.35} ink={0.008} /><mesh position={[0, 0.94, 1.34]}><torusGeometry args={[0.07, 0.018, 8, 20]} /><Of color="#8d9098" metal={0.5} rough={0.35} /></mesh>
    <Roof at={[0, 2.05, 0]} w={5} d={3.3} h={1.35} hip={1.1} of="roof" relief={4} />
    <Block at={[0, 3.35, 0.5]} size={[0.62, 0.9, 0.62]} of="ashlar" ink={0.01} /><Block at={[0, 3.4, 0.82]} size={[0.32, 0.5, 0.02]} of="plain" color="#22150f" /><Round at={[0, 3.38, 0.86]} r={[0.05, 0.12]} h={0.2} color="#c9a23c" metal={0.5} rough={0.35} /><Roof at={[0, 3.8, 0.5]} w={0.85} d={0.85} h={0.5} hip={0.42} of="roof" />
  </group>
);

/** 5.8 and 5.9: a locked school, then a phone as tall as a house, with the feed that ranks outrage first. */
const ThenAndNow: React.FC<{now: boolean}> = ({now}) => {
  const {t, dur} = useShot();
  const swap = ramp(t, dur * 0.5, dur * 0.64);
  const school: V3 = [-3.2, 0, -2.4];
  const phone: V3 = [3.1, 0, -0.9];
  const posts: [string, string, number][] = [['Sourced report', BLUE, swap * 2], ['OUTRAGE!', RED, -swap], ['SHOCKING “truth”!', RED, -swap]];
  const tilt = -0.12;
  return (
    <World
      path={now ? [{at: 0, p: [-1.9, 1.35, 4.6], look: [-2.6, 1.45, -1.5]}, {at: 0.42, p: [2.0, 1.45, 4.9], look: [2.7, 1.6, -0.9]}, {at: 1, p: [3.3, 1.55, 4.7], look: [3.05, 1.62, -0.9]}] : [{p: [-6.0, 1.1, 4.2], look: [-3.5, 1.6, -1.6]}, {p: [-1.9, 1.35, 4.6], look: [-2.6, 1.45, -1.5]}]}
      focus={now && t > dur * 0.25 ? [3.1, 1.4, -0.8] : [-3.2, 1, -0.8]} lens={{blur: 0.012}} sun={COUNTRY_SUN} sky={['#cfe0ea', '#8a7a4a', 0.5]} dust="#fff0c0"
      sheets={now ? [{
        // The screen of the phone, 1.3 m wide.
        at: [phone[0] - 0.65 * Math.cos(tilt), 2.78, phone[2] + 0.09 + 0.65 * Math.sin(tilt)], x: [Math.cos(tilt), 0, -Math.sin(tilt)], y: [0, -1, 0], box: [0, 0, 1300, 2560],
        node: <><rect width={1300} height={2560} rx={60} fill="#d9cfbd" /><rect x={420} y={40} width={460} height={64} rx={32} fill="#17100e" /><Text x={650} y={270} size={120} weight={700}>For you</Text>
          {posts.map(([label, color, move], i) => <g key={label} transform={`translate(650 ${680 + (i + move) * 640})`}><rect x={-590} y={-270} width={1180} height={560} rx={40} fill="#fffaf0" stroke={INK} strokeWidth={12} /><rect x={-590} y={-270} width={70} height={560} rx={30} fill={color} /><circle cx={-430} cy={-170} r={54} fill="#b8ab98" /><rect x={-340} y={-200} width={420} height={30} rx={15} fill="#b8ab98" /><rect x={-340} y={-150} width={260} height={22} rx={11} fill="#d6cbb9" /><Text x={-480} y={50} size={100} anchor="start" weight={700} color={color === RED ? RED : INK}>{label}</Text>{['♥', '↻', '✉'].map((s, k) => <Text key={s} x={-420 + k * 190} y={220} size={84} color="#7d6d5c">{s}</Text>)}</g>)}
          <path d="M0 2560 L760 0 H980 L220 2560 Z" fill="#fff" opacity={0.07} /></>,
      }] : []}
      over={(on) => now && t > dur * 0.26 ? <Name on={on} at={[phone[0], 3.0, phone[2]]} high={0.12} top={90} from={dur * 0.38}>Now: outrage ranked first</Name> : <Name on={on} at={[school[0], 4.0, school[2] + 1]} high={0.15} top={90} from={now ? -1 : dur * 0.25}>Then: schooling kept limited</Name>}
    >
      <Country t={t}><Tufts x={[-8, 7]} z={[-4, 3]} n={1700} /><Ground w={1.2} d={5} at={[school[0], 0.006, 1.2]} of="earth" /><Palm at={[-6.4, 0, -3]} h={4.6} t={t} /><Palm at={[-0.4, 0, -4.4]} h={5} lean={-0.5} seed={3} t={t} /><Tree at={[0.6, 0, -7]} s={1.9} /><Tree at={[6.4, 0, -6]} s={2} seed={4} /><Palm at={[5.8, 0, -3.4]} h={4.6} seed={6} t={t} /></Country>
      <ClosedSchool at={school} />
      {[-1.1, -0.45, 0.5, 1.15].map((x, i) => <Cutout key={x} who={i % 2 ? PupilGirl : Pupil} view="back" position={[school[0] + x, 0, 0.15 + 0.2 * (i % 2)]} pose={{...idle(t, i / 4), head: 4 * Math.sin(t * 0.9 + i * 2)}} />)}
      <group position={phone} rotation={[0, tilt, 0]}><Block at={[0, 1.49, 0]} size={[1.46, 2.86, 0.14]} of="plain" color="#1d1613" rough={0.3} ink={0.012} /><Block at={[0.75, 2, 0]} size={[0.03, 0.3, 0.05]} of="plain" color="#3a2f2a" /></group>
      {now ? ([[Pupil, 1.75, 0.2, true], [PupilGirl, 1.35, -0.4, true], [Pupil, 4.5, 0.2, false], [PupilGirl, 4.95, -0.35, false]] as const).map(([who, x, z, flip], i) => <Cutout key={i} who={who} view="side" flip={flip} position={[x, 0, z]} pose={{...idle(t, i / 4), head: -5, armL: [30, 70], blink: blinks(t, dur * 0.5 + i * 0.6)}} />) : null}
    </World>
  );
};
export const SplitThen: React.FC = () => <ThenAndNow now={false} />;
export const SplitNow: React.FC = () => <ThenAndNow now />;

const sign = (text: string, w: number, h: number, ink: string, paper: string, font = '"American Typewriter", Courier, monospace', size = 0.5) => paint(`sign${text}${w}${h}${ink}${paper}`, w, h, (c) => { c.fillStyle = paper; c.fillRect(0, 0, w, h); c.strokeStyle = ink; c.lineWidth = h * 0.04; c.strokeRect(h * 0.07, h * 0.07, w - h * 0.14, h * 0.86); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${h * size}px ${font}`; c.fillText(text, w / 2, h * 0.53); });
const lines = () => paint('post', 320, 240, (c) => { c.fillStyle = '#fbf4e2'; c.fillRect(0, 0, 320, 240); c.strokeStyle = '#2a1a12'; c.lineWidth = 10; c.strokeRect(5, 5, 310, 230); c.fillStyle = '#8a7a68'; c.beginPath(); c.arc(60, 58, 24, 0, 7); c.fill(); c.fillRect(100, 48, 150, 18); [112, 146, 180].forEach((y, i) => c.fillRect(38, y, 244 - i * 50, 16)); });

const Gear: React.FC<{at: V3; r: number; turn: number}> = ({at, r, turn}) => (
  <group position={at} rotation={[0, 0, turn]}><Round at={[0, 0, 0]} r={r} h={0.05} rot={[Math.PI / 2, 0, 0]} color="#d9a23a" metal={0.15} rough={0.35} />{Array.from({length: 10}, (_, i) => <Block key={i} at={[r * 1.08 * Math.cos((i * Math.PI) / 5), r * 1.08 * Math.sin((i * Math.PI) / 5), 0]} rot={[0, 0, (i * Math.PI) / 5]} size={[r * 0.36, r * 0.3, 0.05]} of="plain" color="#d9a23a" metal={0.15} rough={0.35} />)}<Round at={[0, 0, 0.02]} r={r * 0.3} h={0.05} rot={[Math.PI / 2, 0, 0]} color="#3a2a1c" /></group>
);

/** 5.10: posts go in, a score comes out. The three questions light up as the narrator names them. */
export const RankingSystem: React.FC = () => {
  const {t, dur} = useShot();
  const iron = {of: 'plain' as const, color: '#4d4a54', metal: 0.45, rough: 0.42, ink: 0.01};
  const busy = 0.5 + 0.5 * Math.sin(t * 7);
  return (
    <World
      path={[{at: 0, p: [-3.1, 1.35, 3.3], look: [-1.1, 1.25, 0]}, {at: 0.5, p: [0.2, 1.5, 3.7], look: [0, 1.45, 0]}, {at: 1, p: [0.5, 1.7, 5.4], look: [0, 1.62, 0]}]} focus={[0, 1.3, 0.4]} lens={{blur: 0.014}}
      bulbs={[{at: [-2.2, 2.6, 1.8], color: '#ffc27a', power: 1.0, reach: 2, shadow: true}, {at: [2.3, 2.6, 1.8], color: '#ffc27a', power: 0.9, reach: 2}, {at: [0, 1.5, 1.3], color: '#ffb050', power: 0.35 + 0.15 * busy, reach: 0.9}]} sky={['#8a8ca8', '#5a3a2a', 0.42]} dust="#ffc880"
    >
      <Room w={11} d={5.4} h={3.6} wall={{of: 'brick', color: '#7a4030', relief: 4}} floor={{of: 'concrete', color: '#7d7468'}} ceiling="#2a2020" beams="#2a1c16" base="#2a1a14" />
      {[-2.2, 2.3].map((x) => <Globe key={x} at={[x, 2.85, 1.2]} hang={0.6} />)}
      <Block at={[0, 0.72, 0.2]} size={[9.4, 0.07, 0.72]} of="plain" color="#2a2628" rough={0.6} ink={0.008} />{[-1, 1].map((s) => <Block key={s} at={[0, 0.7, 0.2 + s * 0.4]} size={[9.4, 0.14, 0.05]} {...iron} />)}
      {Array.from({length: 15}, (_, i) => <group key={i} position={[-4.4 + i * 0.63, 0.7, 0.64]} rotation={[0, 0, -t * 4]}><Round r={0.06} h={0.04} rot={[Math.PI / 2, 0, 0]} color="#a0a2aa" metal={0.5} rough={0.35} /><Block at={[0, 0, 0.022]} size={[0.11, 0.02, 0.01]} of="plain" color="#2a2628" /></group>)}
      {[-4, -2.4, 2.4, 4].flatMap((x) => [-0.12, 0.52].map((z) => <Block key={`${x}${z}`} at={[x, 0.33, z]} size={[0.09, 0.68, 0.09]} {...iron} />))}
      {Array.from({length: 9}, (_, i) => {
        const x = ((t * 0.62 + i * 1.02) % 9.2) - 4.6;
        if (Math.abs(x) < 0.78) return null;
        const out = x > 0;
        return <group key={i} position={[x, 0.76, 0.25]} rotation={[-0.16, 0, 0]}><Block at={[0, 0.2, 0]} size={[0.54, 0.4, 0.03]} of="plain" color="#e8dcc0" /><mesh position={[0, 0.2, 0.017]}><planeGeometry args={[0.54, 0.4]} /><meshStandardMaterial map={out ? sign(String(Math.floor(40 + 59 * pick(i))), 320, 240, RED, '#fbf4e2', undefined, 0.56) : lines()} roughness={0.8} /></mesh></group>;
      })}
      {/* The machine. */}
      <Block at={[0, 1.15, 0.1]} size={[1.7, 1.5, 1.3]} {...iron} /><Block at={[0, 1.93, 0.1]} size={[1.85, 0.09, 1.45]} {...iron} /><Block at={[0, 0.2, 0.1]} size={[1.85, 0.4, 1.45]} {...iron} />{[-1, 1].map((s) => <Block key={s} at={[s * 0.86, 0.98, 0.2]} size={[0.03, 0.5, 0.64]} of="plain" color="#0e0a0c" />)}
      <mesh position={[0, 1.55, 0.756]}><planeGeometry args={[1.3, 0.42]} /><meshBasicMaterial map={sign('RANKING', 780, 252, '#ffce6a', '#1a1012')} color={[1.35, 1.35, 1.35]} toneMapped={false} /></mesh>
      {[-0.46, 0, 0.46].map((x, i) => <Gear key={x} at={[x, 1.06, 0.79]} r={0.17} turn={t * (i % 2 ? -1.6 : 1.6)} />)}
      {[-0.3, 0, 0.3].map((x, i) => <mesh key={x} position={[x, 2.04, 0.55]}><sphereGeometry args={[0.055, 16, 12]} /><meshBasicMaterial color={Math.sin(t * 7 + i * 2) > 0 ? [5, 1.2, 0.5] : [0.3, 0.05, 0.04]} toneMapped={false} /></mesh>)}
      {[-0.55, 0.55].map((x) => <group key={x}><Round at={[x, 2.8, -0.2]} r={0.13} h={1.7} {...iron} ink={undefined} /><Round at={[x, 2.1, -0.2]} r={0.18} h={0.1} {...iron} ink={undefined} /></group>)}
      {/* The questions hang over the belt. */}
      {['Bias?', 'Accuracy?', 'Manipulation?'].map((q, i) => {
        const on = ramp(t, dur * 0.55 + i * 0.9, dur * 0.55 + i * 0.9 + 0.3) > 0.5;
        const x = [-1.62, 0, 1.62][i];
        return <group key={q} position={[x, 2.42, 0.95]}>{[-0.5, 0.5].map((s) => <Round key={s} at={[s, 0.65, 0]} r={0.01} h={1} color="#1d1613" />)}<Block at={[0, 0, 0]} size={[1.5, 0.4, 0.06]} of="plain" color={on ? '#c9962e' : '#2a1f1c'} ink={0.01} /><mesh position={[0, 0, 0.034]}><planeGeometry args={[1.44, 0.34]} /><meshBasicMaterial map={sign(q, 900, 212, on ? '#17100e' : '#8a7767', on ? '#f0c63a' : '#2e2320', 'Baskerville, serif', 0.56)} color={on ? [1.25, 1.2, 1.1] : [0.5, 0.5, 0.5]} toneMapped={false} /></mesh></group>;
      })}
    </World>
  );
};

/** 5.11: the Noli in a display case. The glass fades and the book opens. */
export const GlassCase: React.FC = () => {
  const {t, dur} = useShot();
  const glass = 1 - ramp(t, dur * 0.42, dur * 0.56);
  const open = ramp(t, dur * 0.56, dur * 0.8);
  const edge = (at: V3, size: V3) => <mesh key={at.concat(size).join()} position={at} renderOrder={4}><boxGeometry args={size} /><meshStandardMaterial color="#e8f4f2" transparent opacity={0.75 * glass} roughness={0.15} /></mesh>;
  const [w, h, d, y] = [0.86, 0.66, 0.66, 1.0];
  return (
    <>
      <World
        path={[{p: [-1.5, 1.75, 2.5], look: [0, 1.15, 0]}, {p: [0.45, 1.85, 1.55], look: [0, 1.12, 0.02]}]} focus={[0, 1.12, 0.1]} lens={{blur: 0.02, vignette: 0.75}}
        bulbs={[{at: [0, 2.9, 0.75], color: '#ffe2b0', power: 1.5, reach: 1.7, shadow: true}, {at: [-2.4, 1.8, -1], color: '#8fa4d8', power: 0.6, reach: 1.4}]} sky={['#7a7c98', '#4a3028', 0.28]} dust="#ffe2b0"
      >
        <Room w={8} d={6} h={3.6} wall={{of: 'damask', color: '#4a2230'}} floor={{of: 'checker', color: '#a89a86', rough: 0.3, relief: 0.3}} panel="#3a2018" base="#22120c" ceiling="#1d1412" />
        {[-2.2, 2.2].map((x) => <group key={x} position={[x, 0, -1.9]}><Block at={[0, 0.5, 0]} size={[0.8, 1, 0.6]} color="#3a2018" ink={0.008} /><Block at={[0, 1.0, 0]} size={[0.9, 0.06, 0.7]} color="#4a2a1c" /><Books at={[0, 1.03, 0]} n={2} seed={x} /></group>)}
        <Cone at={[0, 3.3, 0.3]} h={2.5} r={0.95} color="#ffe2b0" power={0.16} />
        <Block at={[0, 0.46, 0]} size={[0.92, 0.92, 0.72]} color="#5a2f1e" ink={0.008} /><Block at={[0, 0.96, 0]} size={[1.06, 0.08, 0.86]} color="#6e3c26" ink={0.006} /><Block at={[0, 0.5, 0.37]} size={[0.66, 0.6, 0.02]} color="#6e3c26" ink={0.006} /><Block at={[0, 0.6, 0.385]} size={[0.4, 0.12, 0.01]} of="plain" color="#c9a23c" metal={0.5} rough={0.35} />
        <Ball at={[0, 1.03, 0.02]} r={0.3} squash={[1.15, 0.3, 0.85]} color="#8a2228" rough={1} />
        {/* The book rests on the cushion and leans toward the visitor. Its left cover turns on the spine. */}
        <group position={[-0.13 * (1 - open), 1.16, 0.02]} rotation={[-0.95, 0, 0]}>
          <Block at={[0.135, 0, -0.005]} size={[0.28, 0.4, 0.012]} color="#7c5a34" /><Block at={[0.13, 0, 0.02]} size={[0.26, 0.38, 0.04]} of="plain" color="#e8dcba" /><mesh position={[0.13, 0, 0.0412]} receiveShadow><planeGeometry args={[0.26, 0.38]} /><meshStandardMaterial map={pageOfText(1)} roughness={0.95} /></mesh>
          <group position={[0, 0, 0.022 + 0.024 * (1 - open)]} rotation={[0, -Math.PI * open, 0]}><Block at={[0.135, 0, 0.004]} size={[0.28, 0.4, 0.012]} color="#7c5a34" /><Photo file="noli_cover.jpg" w={0.28} h={0.4} position={[0.135, 0, 0.0115]} /><mesh position={[0.13, 0, -0.022 * open - 0.003]} rotation={[0, Math.PI, 0]} receiveShadow><planeGeometry args={[0.26, 0.38]} /><meshStandardMaterial map={pageOfText(-1)} roughness={0.95} /></mesh>{open > 0.02 ? <Block at={[0.13, 0, -0.011 * open - 0.002]} size={[0.26, 0.38, 0.02 * open + 0.001]} of="plain" color="#e8dcba" /> : null}</group>
        </group>
        {glass > 0.01 ? (
          <>
            {[-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [edge([(a * w) / 2, y + h / 2, (b * d) / 2], [0.016, h, 0.016]), edge([0, y + (a > 0 ? h : 0), (b * d) / 2], [w, 0.016, 0.016]), edge([(b * w) / 2, y + (a > 0 ? h : 0), 0], [0.016, 0.016, d])]))}
            {([[[0, y + h / 2, d / 2], [w, h, 0.004]], [[w / 2, y + h / 2, 0], [0.004, h, d]], [[-w / 2, y + h / 2, 0], [0.004, h, d]], [[0, y + h, 0], [w, 0.004, d]]] as [V3, V3][]).map(([at, size], i) => <mesh key={i} position={at} renderOrder={5}><boxGeometry args={size} /><meshBasicMaterial color="#9fc4d0" transparent opacity={0.075 * glass} depthWrite={false} blending={AdditiveBlending} /></mesh>)}
            {[-0.2, 0.06].map((x, i) => <mesh key={x} position={[x, y + h / 2, d / 2 + 0.005]} rotation={[0, 0, -0.5]} renderOrder={6}><planeGeometry args={[0.1 - i * 0.05, h * 0.8]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.1 * glass} depthWrite={false} blending={AdditiveBlending} /></mesh>)}
          </>
        ) : null}
      </World>
      <Illustration />
    </>
  );
};

/** 5.12: "read, build, and share" on a school blackboard, then the closing text of the script. */
export const Closing: React.FC = () => {
  const {t, dur} = useShot();
  const end = dur - 5;
  const list = ['What we read', 'What we build', 'What we share'];
  const chalk = '#f2f2e2';
  const gone = ramp(t, end - 0.5, end);
  const k = end / dur;
  const read = {item: <Book />, hangs: true};
  return (
    <World
      path={[{at: 0, p: [2.6, 1.35, 3.0], look: [0.9, 1.2, -1.4]}, {at: k * 0.8, p: [0.4, 1.35, 2.5], look: [0.1, 1.4, -2.2]}, {at: 1, p: [-0.75, 1.6, 0.75], look: [-0.8, 1.68, -2.7]}]} focus={[-0.8 + 1.6 * (1 - gone), 1.4, -2 - 0.7 * gone]} lens={{haze: 0.05, blur: 0.012}} sun={{from: [5.4, 6, -7], to: [0.9, 0, 0], power: 1.4, area: 6}} sky={['#e0dccc', '#8a6a4a', 0.56]}
      sheets={[{
        at: [-2.4, 2.48, -2.705], x: [2, 0, 0], y: [0, -2, 0], box: [0, 0, 1600, 800],
        node: (
          <>
            <g opacity={1 - gone}>
              {list.map((w, i) => { const s = ramp(t, end * 0.5 + i * 0.9, end * 0.5 + i * 0.9 + 0.4); return <g key={w} transform={`translate(190 ${215 + i * 205})`}><path d="M0 -88 H104 V16 H0 Z" fill="none" stroke={chalk} strokeWidth={9} strokeLinejoin="round" opacity={0.9} /><g strokeDasharray={220} strokeDashoffset={220 * (1 - s)}><Line d="M18 -36 L46 -2 L122 -116" w={20} color="#f0c63a" /></g><Text x={190} y={6} size={120} anchor="start" color={chalk} opacity={0.94}>{w}</Text></g>; })}
            </g>
            <g opacity={ramp(t, end + 0.2, end + 1.2)}><Text x={800} y={370} size={176} weight={700} color={chalk}>Verification</Text><Text x={800} y={560} size={176} weight={700} color={chalk}>is civic work.</Text></g>
          </>
        ),
      }]}
    >
      <Study wall={{of: 'plaster', color: '#c9bb98'}} panel="#4f7a5c" floor="#8a5a34" window={{x: 2.75, y: 0.95, w: 1.2, h: 1.5}}><Table at={[-2.6, 0, -1.6]} w={1.2} h={0.6} /><Books at={[-2.8, 0.6, -1.6]} n={4} seed={2} /></Study>
      <Blackboard at={[-0.8, 1.68, -2.72]} w={3.2} h={1.6} lines={[]} />
      {([[PupilGirl, 1.5, -0.95, 0], [Pupil, 2.15, -0.75, 0.5]] as const).map(([who, x, z, s]) => <Cutout key={who.name} who={who} view="front" position={[x, 0, z]} pose={{...idle(t, s), armR: [-12, -78], holdR: read, head: 3 * Math.sin(t * 0.8 + s * 4), blink: blinks(t, 1.5 + s, 5 + s)}} />)}
    </World>
  );
};
