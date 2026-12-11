/**
 * Character scenes in full 3D sets, replacing the archival prints with drawn figures beside them.
 * Sets come from the kit (kit.tsx); the drawn cast stands in them as lit cutouts (Puppet). Times are seconds into the
 * shot, matched to the narration in data/timing.json.
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import type {Character, Pose} from '../characters/Figure';
import {SIT, blinks, breathe, idle, layer, point, talk, walk} from '../characters/motions';
import {Teodora} from '../characters/Teodora';
import {Bonifacio, Burgos, CivilGuard, DelPilar, Farmer, Friar, Gomez, Judge, Katipunero, KatipuneroHat, LopezJaena, Official, PupilBoy, PupilGirl, StudentBowler, StudentC, StudentD, StudentMustache, Teacher, Valenzuela, Ventura, Zamora} from '../characters/cast';
import {Group} from '../characters/Group';
import {Book, Sheet} from '../characters/held';
import {C, F} from '../style';
import {Paciano} from '../characters/Paciano';
import {Pepe} from '../characters/Pepe';
import {Rizal, YoungRizal} from '../characters/Rizal';
import {Label, YearTag} from '../ui';
import {Cam, Set, Sky, Stage, Sun, dist, useAssets, useSeconds} from './Stage3D';
import {Birds, Block, Books, Cane, Clouds, Flag, Flame, Flurry, Palm, Ridge, Sea, Shaft, SkyDome, Smoke, Solid, arcade, blotches, brick, capiz, gable, ground, lathe, matte, paint, planks, plaster, roofTiles, stone, thatch, tiles, useImages, wallpaper, weave, type V3} from './kit';
import {Overlay, Puppet, STEAMER_HIDE, STRIDE, clamp01, mix3, ramp, steamerSkin, useDolly} from './scenes';

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- architecture shared by the Manila sets ----------

/** A church dome on a drum, with a lantern and a cross: seen above the city walls. */
const Cupola: React.FC<{at: V3; r?: number}> = ({at, r = 4}) => {
  const wall = matte('#ffffff', plaster('#ddd0b6'));
  const dome = matte('#7c8c86', undefined, 0.6);
  return (
    <group position={at}>
      <Solid geo={lathe([[r, 0], [r, r * 0.9], [r * 1.08, r * 0.92], [r * 1.08, r * 1.02], [0, r * 1.02]], 24)} mat={wall} line={2} />
      <Solid geo={lathe(Array.from({length: 11}, (_, i) => [r * 1.02 * Math.cos((i / 10) * Math.PI / 2), r * 1.02 + r * 1.02 * Math.sin((i / 10) * Math.PI / 2)] as [number, number]), 24)} mat={dome} line={2} />
      <Solid geo={lathe([[r * 0.22, r * 2.0], [r * 0.22, r * 2.4], [r * 0.28, r * 2.42], [0.01, r * 2.7]], 12)} mat={wall} line={1.5} />
      <Block at={[0, r * 2.95, 0]} size={[0.12, r * 0.5, 0.12]} mat={matte('#3a3530')} line={1} />
      <Block at={[0, r * 3.05, 0]} size={[r * 0.3, 0.12, 0.12]} mat={matte('#3a3530')} line={1} />
    </group>
  );
};

/** A square bell tower with arched openings at the top and a pyramid roof. */
const BellTower: React.FC<{at: V3; w?: number; h?: number}> = ({at, w = 4, h = 15}) => {
  const wall = matte('#ffffff', plaster('#e2d6bd'));
  return (
    <group position={at}>
      <Block at={[0, h / 2, 0]} size={[w, h, w]} mat={wall} tile={3} line={2} />
      <Block at={[0, h + 0.2, 0]} size={[w + 0.5, 0.4, w + 0.5]} mat={wall} tile={3} line={2} />
      {[0, 1, 2, 3].map((side) => (
        <group key={side} rotation={[0, (side * Math.PI) / 2, 0]}>
          <Block at={[0, h - 2.2, w / 2 + 0.01]} size={[w * 0.42, 2.4, 0.05]} mat={matte('#2a2420')} line={0} cast={false} />
          <Block at={[0, h - 5.8, w / 2 + 0.01]} size={[w * 0.3, 1.4, 0.05]} mat={matte('#2a2420')} line={0} cast={false} />
        </group>
      ))}
      <Solid at={[0, h + 0.4, 0]} geo={lathe([[w * 0.72, 0], [0.02, w * 0.9]], 4)} rot={[0, Math.PI / 4, 0]} mat={matte('#ffffff', roofTiles('#a0583a'))} line={2} />
      <Block at={[0, h + 0.4 + w * 0.9 + 0.5, 0]} size={[0.12, 1, 0.12]} mat={matte('#3a3530')} line={1} />
      <Block at={[0, h + 0.4 + w * 0.9 + 0.65, 0]} size={[0.6, 0.12, 0.12]} mat={matte('#3a3530')} line={1} />
    </group>
  );
};

/** The walls of Intramuros seen from the field outside: stone, a walkway of merlons, a gate, roofs and churches behind. */
const Walls: React.FC<{z: number}> = ({z}) => {
  const wall = matte('#ffffff', stone('#a69c86'));
  const roof = matte('#ffffff', roofTiles('#a65c3c'));
  return (
    <group position={[0, 0, z]}>
      <Block at={[0, 2.75, 0]} size={[140, 5.5, 3]} mat={wall} tile={2.4} line={2} />
      {Array.from({length: 58}, (_, i) => <Block key={i} at={[-69 + i * 2.4, 5.95, 0.1]} size={[1.4, 0.9, 3.2]} mat={wall} tile={2.4} line={1.5} />)}
      <group position={[9, 0, 1.2]}>
        <Solid geo={arcade(8, 7.5, 2.2, 1, 3.4, 3.2, 2.4)} mat={wall} line={2} />
        <Block at={[0, 2.4, -0.6]} size={[3.4, 4.8, 0.2]} mat={matte('#211b17')} line={0} cast={false} />
        {[-3.2, -1.6, 0, 1.6, 3.2].map((x) => <Block key={x} at={[x, 7.95, 0]} size={[1, 0.9, 2.4]} mat={wall} tile={2.4} line={1.5} />)}
      </group>
      {[[-40, 9, 2.2], [-27, 7, 1.8], [-4, 10, 2.6], [22, 8, 2], [36, 11, 2.4], [52, 8, 1.8]].map(([x, w, h], i) => (
        <group key={i} position={[x, 4.8, -6 - (i % 2) * 3]} rotation={[0, Math.PI / 2, 0]}>
          <Solid geo={gable(6, w, h, 1.6)} mat={roof} line={2} />
        </group>
      ))}
      <Cupola at={[-14, 4, -22]} r={3.6} />
      <BellTower at={[16, 0, -16]} w={3.6} h={14} />
      <BellTower at={[-31, 0, -26]} w={3} h={11} />
    </group>
  );
};

// ---------- A1-4 and O4: Bagumbayan field outside the walls of Manila, at dawn ----------

const CROWD: [Character, number, number][] = [
  [Farmer, -3.9, -1.6], [Official, -2.6, -1.2], [KatipuneroHat, -1.5, -1.8], [Katipunero, 1.4, -1.6], [StudentBowler, 2.6, -1.1], [Farmer, 3.8, -1.8],
  [Official, -4.4, -0.2], [KatipuneroHat, -3.0, 0.3], [PupilBoy, -1.9, -0.4], [Katipunero, 2.0, -0.1], [StudentMustache, 3.3, 0.4], [KatipuneroHat, 4.5, -0.5],
  [Farmer, -1.0, 0.9], [Official, 1.2, 1.1],
];

/**
 * 1872: the three priests stand before the crowd at dawn; at "executed by garrote" they close their eyes and the light
 * drops. Nothing of the execution is shown. 1896: the same field, Rizal alone before a line of soldiers.
 */
export const BagumbayanScene: React.FC<{year: 1872 | 1896}> = ({year}) => {
  const t = useSeconds();
  const k = useDolly();
  const early = year === 1872;
  const close = early ? ramp(t, 8.6, 9.4) : 0;
  const cam = early ? mix3([0.4, 1.55, 5.6], [0, 1.45, 2.9], k) : mix3([0.3, 1.5, 5.2], [0, 1.4, 2.7], k);
  const look: V3 = early ? [0, 1.25, -5.6] : [0, 1.0, -7];
  const priest = (i: number): Pose => layer(breathe(t, i * 0.3), {head: -4 - 7 * close, y: 5 * close, blink: close > 0.5 || blinks(t, 2.1 + i * 0.9, 6.3 + i * 0.4)});
  const fieldMat = useMemo(() => matte('#ffffff', ground('#9c9a63', 700)), []);
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, look), aperture: 0.0015, maxblur: 0.008, bloom: 0.35, threshold: 0.9}} env={0.25} exposure={0.95 - 0.12 * close}>
        <Sky color="#f0c896" fog={['#ecc79c', 30, 210]} />
        <SkyDome top="#3d4a77" mid="#cf957c" low="#f7d29a" sun={[0.42, 0.07, -1]} sunSize={0.035} glow={1.4} sunColor="#ffd6a0" />
        <Clouds n={8} seed={21} y={[16, 46]} z={[-250, -150]} size={70} color="#ffcfb0" />
        <Ridge z={-240} h={14} color="#8f8aa3" haze="#e6c3a8" seed={31} peaks={0.6} />
        <hemisphereLight args={['#f2c9a0', '#5a4a3a', 0.75]} />
        <Sun pos={[14, 6, -10]} color="#ffc489" intensity={2.4 * (1 - 0.4 * close)} size={14} />
        <directionalLight position={[-6, 5, 10]} color="#9fb3d9" intensity={0.55} />
        <Block at={[0, -0.05, -40]} size={[320, 0.1, 160]} mat={fieldMat} tile={4} line={0} cast={false} />
        <Walls z={-36} />
        {[[-26, -29, 8, 1], [-19, -27, 7, -0.8], [21, -28, 8.5, 0.9], [28, -30, 7, -1], [35, -27, 9, 1.1]].map(([x, z, h, l], i) => <Palm key={i} at={[x, 0, z]} h={h} lean={l} seed={40 + i} dir={i * 1.7} />)}
        {early ? (
          <>
            <Block at={[0, 0.22, -5.6]} size={[5.4, 0.44, 2.2]} mat={matte('#ffffff', planks('#7a5a3c'))} tile={1.2} line={2} />
            <Block at={[0, 0.11, -4.25]} size={[1.2, 0.22, 0.5]} mat={matte('#ffffff', planks('#7a5a3c'))} tile={1.2} line={2} />
            {[Gomez, Burgos, Zamora].map((who, i) => <Puppet key={i} cam={cam} at={[(i - 1) * 1.0, 0.44, -5.6]} who={who} view="front" pose={priest(i)} />)}
            {[-3.3, 3.3].map((x) => <Puppet key={x} cam={cam} at={[x, 0, -5.1]} who={CivilGuard} view="front" dark={0.3} />)}
          </>
        ) : (
          <>
            <Puppet cam={cam} at={[0, 0, -5.6]} who={Rizal} view="back" pose={breathe(t)} />
            {[0, 1, 2, 3, 4, 5].map((i) => <Puppet key={i} cam={cam} at={[-6.4 + i * 0.6, 0, -9.5 + i * 0.12]} who={CivilGuard} view="side" flip dark={0.55} />)}
          </>
        )}
        {CROWD.map(([who, x, z], i) => <Puppet key={i} cam={cam} at={[x, 0, z]} who={who} view="back" dark={0.62} sharpness={1} />)}
        {t > 9.2 && early && <Birds from={[6, 7.5, -34]} vel={[1.6, 1.1, 0.6]} n={8} size={0.6} start={9.2} color="#1f1c22" />}
        <Cam pos={cam} look={look} fov={early ? 34 : 36} />
      </Stage>
      <Overlay>
        <YearTag text={String(year === 1896 ? Math.round(1882 + 14 * (1 - (1 - clamp01((t - 0.4) / 1.6)) ** 2)) : year)} />
        <Label x={96} y={150} align="left" text="Bagumbayan, Manila" size={44} delay={8} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ---------- A1-5: the arcade of the Colegio de San José ----------

/** Burgos talks with Paciano under the arches; Burgos fades, and Paciano turns and walks out of the school. */
export const CorridorScene: React.FC = () => {
  const t = useSeconds();
  const k = useDolly();
  const cam = mix3([0.0, 1.05, 3.7], [0.8, 1.0, 3.25], k);
  const fade = 1 - ramp(t, 4.5, 5.2);
  const spin = clamp01((t - 4.8) / 0.3);
  const walking = Math.max(0, t - 5.2);
  const px = 0.9 + 0.9 * walking;
  const wall = useMemo(() => matte('#ffffff', plaster('#e9dfca')), []);
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [0.4, 1.0, -0.6]), aperture: 0.0018, maxblur: 0.007, bloom: 0.3, threshold: 0.95}} env={0.3} exposure={1.0}>
        <Sky color="#efe9da" fog={['#efe8d8', 30, 160]} />
        <SkyDome top="#4b86c6" mid="#a8cbe6" low="#f1ead8" sunSize={0} glow={0} />
        <Clouds n={6} seed={14} y={[20, 40]} z={[-200, -120]} size={60} />
        <hemisphereLight args={['#dfe9f2', '#7a6248', 0.7]} />
        <Sun pos={[-4, 7, -9]} color="#ffe8c4" intensity={2.8} size={9} />
        <pointLight position={[0.5, 2.2, 2.2]} color="#ffd9a8" intensity={0.6} distance={6} decay={1.5} />
        {/* corridor: tiled floor, the arcade, the ceiling beams */}
        <Block at={[0, -0.05, 1.2]} size={[18, 0.1, 6.6]} mat={matte('#ffffff', tiles('#b4623c', '#c98a5a', 4))} tile={1.0} line={0} cast={false} />
        <Solid at={[0, 0, -2]} geo={arcade(16, 3.2, 0.55, 6, 1.75, 1.85, 1.6)} mat={wall} line={2.5} />
        <Block at={[0, 3.25, 1.2]} size={[18, 0.1, 6.6]} mat={matte('#ffffff', planks('#5a3d27'))} tile={1.5} line={0} />
        {Array.from({length: 9}, (_, i) => <Block key={i} at={[-8 + i * 2, 3.1, 1.2]} size={[0.18, 0.22, 6.6]} mat={matte('#4a311e')} line={1.5} />)}
        <Block at={[0, 0.06, -1.6]} size={[16, 0.12, 0.3]} mat={matte('#ffffff', stone('#b7ad98', 2))} tile={1} line={1.5} />
        {/* the courtyard in the sun */}
        <Block at={[0, -0.06, -11]} size={[40, 0.1, 18]} mat={matte('#ffffff', ground('#6aa847', 400))} tile={3} line={0} cast={false} />
        <Block at={[0, -0.04, -8]} size={[1.6, 0.1, 12]} mat={matte('#ffffff', stone('#c4b8a0', 6))} tile={1.6} line={0} cast={false} />
        <Solid at={[0, 0, -9]} geo={lathe([[1.1, 0], [1.15, 0.35], [1.0, 0.4], [0.18, 0.4], [0.16, 0.9], [0.45, 1.0], [0.4, 1.1], [0.08, 1.1], [0.06, 1.5], [0.12, 1.55], [0, 1.6]], 28)} mat={matte('#ffffff', stone('#cfc4ae', 3))} line={2} />
        <Palm at={[-4.5, 0, -8]} h={6} lean={0.7} seed={61} />
        <Palm at={[5, 0, -12]} h={7} lean={-0.8} seed={62} dir={2} />
        <Block at={[0, 3.5, -19]} size={[40, 7, 1]} mat={wall} tile={2} line={2} />
        <Block at={[0, 7.2, -19]} size={[40, 0.5, 1.6]} mat={matte('#ffffff', roofTiles('#9b5a3a'))} tile={1.5} line={2} />
        {Array.from({length: 12}, (_, i) => [0, 1].map((row) => (
          <Block key={`${i}-${row}`} at={[-16.5 + i * 3, 1.6 + row * 3, -18.48]} size={[1, 1.5, 0.05]} mat={matte('#3a2a1e')} line={1} cast={false} />
        )))}
        <Puppet cam={cam} at={[-0.25, 0, -0.6]} who={Burgos} view="side" flip opacity={fade}
          pose={layer(talk(t, t < 4.4 ? 0.8 : 0), breathe(t), {blink: blinks(t, 1.7, 3.6)})} />
        <Puppet cam={cam} at={[px, 0, -0.6 + 0.1 * walking]} who={Paciano} view="side" flip={spin >= 0.5} turn={Math.max(0.12, Math.abs(Math.cos(Math.PI * spin)))}
          pose={t < 5.2 ? layer({head: -3 + 2.5 * Math.sin(t * 2.4)}, breathe(t, 0.4), {blink: blinks(t, 2.4, 4.9)}) : layer(walk(walking * 0.9 / STRIDE), breathe(t, 0.4))} />
        <Cam pos={[cam[0] + 0.5 * walking, cam[1], cam[2]]} look={[0.45 + 0.75 * walking, 0.95, -0.6]} fov={34} />
      </Stage>
      <Overlay>
        <YearTag text="1872" />
        <Label x={96} y={150} align="left" text="San José, Manila" size={44} delay={8} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ---------- A2-2: a café in Madrid at night ----------

const RoundTable: React.FC<{at: V3}> = ({at}) => (
  <group position={at}>
    <Solid geo={lathe([[0.2, 0], [0.2, 0.025], [0.03, 0.04], [0.025, 0.46], [0.42, 0.46], [0.42, 0.495], [0, 0.495]], 28)} mat={matte('#ffffff', plaster('#ece8e0'), 0.35)} line={1.5} />
  </group>
);
/** A bentwood café chair: round seat, splayed legs, a hoop back. `rot` turns it to face its table. */
const Chair: React.FC<{at: V3; rot?: number}> = ({at, rot = 0}) => {
  const wood = matte('#3a2416', undefined, 0.5);
  return (
    <group position={at} rotation={[0, rot, 0]}>
      <Solid geo={lathe([[0.17, 0], [0.17, 0.03], [0, 0.03]], 20)} at={[0, 0.25, 0]} mat={wood} line={1.2} />
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return <Block key={i} at={[0.12 * Math.cos(a), 0.125, 0.12 * Math.sin(a)]} rot={[0.12 * Math.sin(a), 0, -0.12 * Math.cos(a)]} size={[0.025, 0.26, 0.025]} mat={wood} line={1} />;
      })}
      <mesh position={[-0.15, 0.5, 0]} rotation={[0, Math.PI / 2, 0]} material={wood} castShadow><torusGeometry args={[0.13, 0.014, 8, 28]} /></mesh>
      {[-0.08, 0.08].map((z) => <Block key={z} at={[-0.15, 0.36, z]} size={[0.025, 0.22, 0.025]} mat={wood} line={1} />)}
    </group>
  );
};
const BOTTLE = lathe([[0.04, 0], [0.042, 0.02], [0.042, 0.16], [0.03, 0.2], [0.014, 0.23], [0.014, 0.29], [0.018, 0.3], [0, 0.3]], 16);
const GLASS = lathe([[0.022, 0], [0.024, 0.005], [0.004, 0.01], [0.004, 0.05], [0.028, 0.07], [0.032, 0.11], [0.03, 0.11], [0.026, 0.075], [0, 0.07]], 16);

/** Gas lamp on the wall: a brass arm and a glowing globe that lights the wallpaper around it. */
const Sconce: React.FC<{at: V3}> = ({at}) => (
  <group position={at}>
    <Block at={[0, 0, 0.06]} size={[0.04, 0.04, 0.12]} mat={matte('#b08a3a', undefined, 0.35, {metalness: 0.6})} line={1} />
    <mesh position={[0, 0.07, 0.13]}><sphereGeometry args={[0.07, 20, 14]} /><meshBasicMaterial color="#ffd89a" toneMapped={false} /></mesh>
    <pointLight position={[0, 0.1, 0.25]} color="#ffc777" intensity={1.1} distance={3.2} decay={1.4} />
  </group>
);

/**
 * Students gamble and argue over who should lead; one stands and points. Rizal, at a table of his own, looks up
 * from his book. The lens shifts from the card table to him.
 */
export const CafeScene: React.FC = () => {
  const t = useSeconds();
  const k = useDolly();
  const cam = mix3([-3.1, 0.92, 2.7], [0.4, 0.9, 3.6], k);
  const pull = ramp(t, 8.6, 10.2);
  const table: V3 = [-1.3, 0.6, -0.6];
  const rizal: V3 = [1.3, 0, 1.4];
  const focus = lerp(dist(cam, table), dist(cam, [rizal[0], 0.75, rizal[2]]), pull);
  const turn = (first: boolean) => clamp01(0.5 + (first ? 1.6 : -1.6) * Math.sin((Math.PI * t) / 1.7));
  const mats = useMemo(() => ({
    floor: matte('#ffffff', tiles('#2b2a2e', '#dcd6c8', 4), 0.45),
    panel: matte('#ffffff', planks('#4a2c1c', 5), 0.6),
    paper: matte('#ffffff', wallpaper('#5a2026', '#7f3b3a')),
    wood: matte('#3b2416', undefined, 0.5),
    marble: matte('#ffffff', plaster('#ece8e0'), 0.3),
    ceiling: matte('#ffffff', planks('#2e1d12', 8)),
    gold: matte('#b08a3a', undefined, 0.35, {metalness: 0.6}),
  }), []);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({color: '#cfe0da', roughness: 0.1, transparent: true, opacity: 0.45}), []);
  const bottles = useMemo(() => ['#2d5a38', '#5a3a1e', '#2d5a38', '#7a2a1e', '#5a3a1e', '#2d5a38', '#6e6a3a', '#5a3a1e'].map((c) => matte(c, undefined, 0.25)), []);
  return (
    <AbsoluteFill>
      <Stage lens={{focus, aperture: 0.0022, maxblur: 0.008, bloom: 0.45, threshold: 0.9}} env={0.12} exposure={1.05}>
        <Sky color="#120c0a" />
        <hemisphereLight args={['#ffd9a8', '#2a1a12', 0.35]} />
        <directionalLight position={[2, 4, 3]} color="#ffdcae" intensity={0.5} />
        <pointLight position={[-1.3, 2.2, 0.3]} color="#ffcf8a" intensity={0.8} distance={4} decay={1.4} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />
        <Block at={[0, -0.05, 0]} size={[9, 0.1, 7.5]} mat={mats.floor} tile={0.9} line={0} cast={false} />
        {/* back wall and left wall: panelled below, papered above */}
        <Block at={[0, 0.38, -3.5]} size={[9, 0.76, 0.08]} mat={mats.panel} tile={0.8} line={1.5} />
        <Block at={[0, 1.64, -3.52]} size={[9, 1.76, 0.05]} mat={mats.paper} tile={1.1} line={0} />
        <Block at={[0, 0.78, -3.44]} size={[9, 0.05, 0.06]} mat={mats.wood} line={1.2} />
        <Block at={[-4.5, 0.38, 0]} size={[0.08, 0.76, 7.5]} mat={mats.panel} tile={0.8} line={1.5} />
        <Block at={[-4.52, 1.64, 0]} size={[0.05, 1.76, 7.5]} mat={mats.paper} tile={1.1} line={0} />
        <Block at={[0, 2.58, 0]} size={[9, 0.12, 7.5]} mat={mats.ceiling} tile={1.4} line={0} />
        {/* mirror and pictures on the back wall */}
        <Block at={[-1.2, 1.65, -3.46]} size={[1.7, 1.0, 0.04]} mat={mats.gold} line={1.5} />
        <Block at={[-1.2, 1.65, -3.43]} size={[1.55, 0.86, 0.02]} mat={matte('#39404a', undefined, 0.12, {metalness: 0.7})} line={0} />
        {[[-3.3, 1.7], [1.1, 1.75]].map(([x, y]) => (
          <group key={x}>
            <Block at={[x, y, -3.46]} size={[0.62, 0.8, 0.04]} mat={mats.gold} line={1.2} />
            <Block at={[x, y, -3.43]} size={[0.5, 0.68, 0.02]} mat={matte('#6b5a3e')} line={0} />
          </group>
        ))}
        {[-2.6, 0.2, 3.4].map((x) => <Sconce key={x} at={[x, 1.55, -3.48]} />)}
        {/* the bar */}
        <Block at={[2.7, 0.34, -2.75]} size={[3, 0.68, 0.6]} mat={mats.panel} tile={0.8} line={2} />
        <Block at={[2.7, 0.7, -2.75]} size={[3.1, 0.05, 0.72]} mat={mats.marble} tile={1} line={1.5} />
        {[1.2, 1.55].map((y) => <Block key={y} at={[2.7, y, -3.36]} size={[3, 0.04, 0.24]} mat={mats.wood} line={1} />)}
        {[1.2, 1.55].map((y, r) => bottles.map((m, i) => <Solid key={`${r}-${i}`} at={[1.45 + i * 0.36 + r * 0.12, y + 0.02, -3.36]} geo={BOTTLE} mat={m} line={1} />))}
        {/* window to the night street */}
        <Block at={[-4.47, 1.4, -0.4]} size={[0.04, 1.4, 1.1]} mat={matte('#1c2a44', undefined, 0.2, {emissive: '#1a2b4a', emissiveIntensity: 0.6})} line={0} />
        {[-0.95, 0.15].map((z) => <Block key={z} at={[-4.44, 1.4, -0.4 + z * 0.5 + 0.2]} size={[0.06, 1.46, 0.05]} mat={mats.wood} line={1} />)}
        <Block at={[-4.44, 1.4, -0.4]} size={[0.06, 0.05, 1.16]} mat={mats.wood} line={1} />
        {/* tables, chairs, cards, coins, bottles, glasses */}
        {([[-1.3, -0.6], [1.5, -1.7], [0.85, 1.4], [-2.9, -2.3]] as [number, number][]).map(([x, z]) => <RoundTable key={x} at={[x, 0, z]} />)}
        <Chair at={[-1.78, 0, -0.6]} rot={0} />
        <Chair at={[-0.82, 0, -0.6]} rot={Math.PI} />
        <Chair at={[1.5, 0, -1.22]} rot={-Math.PI / 2} />
        <Chair at={[1.3, 0, 1.4]} rot={Math.PI} />
        <Chair at={[-2.9, 0, -1.85]} rot={-Math.PI / 2} />
        {Array.from({length: 7}, (_, i) => <Block key={i} at={[-1.42 + (i % 4) * 0.08, 0.498, -0.68 + Math.floor(i / 4) * 0.13]} rot={[0, i * 0.7, 0]} size={[0.055, 0.002, 0.08]} mat={matte('#f4efe4')} line={0.8} cast={false} />)}
        {[0, 1, 2].map((i) => <Solid key={i} at={[-1.12 + i * 0.05, 0.495, -0.48]} geo={lathe([[0.018, 0], [0.018, 0.012 + i * 0.006], [0, 0.012 + i * 0.006]], 12)} mat={mats.gold} line={0.8} />)}
        <Solid at={[-1.25, 0.495, -0.4]} geo={BOTTLE} mat={bottles[3]} line={1} />
        {[[-1.55, -0.45], [-1.05, -0.75], [1.4, -1.6], [0.75, 1.25]].map(([x, z]) => <mesh key={x} position={[x, 0.495, z]} geometry={GLASS} material={glass} />)}
        <Block at={[0.92, 0.505, 1.45]} size={[0.16, 0.02, 0.22]} mat={matte('#5a2a1e')} line={1} />
        <Smoke at={[-1.0, 0.62, -0.55]} rise={0.22} wind={[0.04, 0, 0.02]} size={0.22} n={12} life={5} opacity={0.22} color="#efe7da" />
        {/* the students: two at cards, one standing and pointing, one at the bar; Rizal apart with a book */}
        <Puppet cam={cam} at={[-1.78, 0, -0.6]} who={StudentBowler} view="side" flip pose={layer(SIT, talk(t, turn(true)), breathe(t), {blink: blinks(t, 1.9, 5.2)})} />
        <Puppet cam={cam} at={[-0.82, 0, -0.6]} who={StudentMustache} view="side" pose={layer(SIT, talk(t, turn(false)), breathe(t, 0.3), {blink: blinks(t, 2.7, 7.1)})} />
        <Puppet cam={cam} at={[-1.3, 0, -1.45]} who={StudentC} view="front" pose={layer(idle(t), point(t, ramp(t, 5, 5.6) * (1 - ramp(t, 9.5, 10.2))), breathe(t, 0.6), {blink: blinks(t, 3.3, 8.2)})} />
        <Puppet cam={cam} at={[2.1, 0, -2.25]} who={StudentD} view="side" flip pose={layer(idle(t, 0.4), breathe(t, 0.8))} />
        <Puppet cam={cam} at={rizal} who={YoungRizal} view="side" pose={layer(SIT, {head: -9 + 9 * ramp(t, 4.2, 4.8), armL: [40, 70], armR: [30, 60]}, breathe(t, 0.1), {blink: blinks(t, 2.2, 6.4, 9.9)})} />
        <Cam pos={cam} look={mix3([-1.2, 0.62, -0.8], [0.6, 0.62, -0.4], k)} fov={36} />
      </Stage>
      <Overlay>
        <YearTag text="1883" />
        <Label x={96} y={150} align="left" text="Madrid" size={46} delay={8} color="#f3e6c8" />
      </Overlay>
    </AbsoluteFill>
  );
};

// ---------- A2-3 and A3-6: a print shop (Barcelona 1889, then Ghent 1891) ----------

const typeCase = () => paint('typecase', (g, r, w, h) => {
  g.fillStyle = '#3a2618';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) {
    const cw = w / 14, ch = h / 7;
    g.fillStyle = '#1f150e';
    g.fillRect(i * cw + 3, j * ch + 3, cw - 6, ch - 6);
    g.fillStyle = '#8d8a84';
    for (let k = 0; k < 10; k++) g.fillRect(i * cw + 6 + r() * (cw - 14), j * ch + 6 + r() * (ch - 14), 3, 3);
  }
}, 512, 256);

/** A hand press: iron frame, platen, bed and the bar that pulls the platen down. `pull` is 0 to 1. */
const HandPress: React.FC<{at: V3; pull: number}> = ({at, pull}) => {
  const iron = matte('#2b2c30', undefined, 0.45, {metalness: 0.5});
  const brass = matte('#b38b3e', undefined, 0.35, {metalness: 0.6});
  return (
    <group position={at}>
      <Block at={[0.2, 0.05, 0]} size={[1.5, 0.1, 0.5]} mat={iron} round={0.02} line={2} />
      {[-0.3, 0.3].map((x) => <Block key={x} at={[x, 0.62, 0]} size={[0.1, 1.15, 0.18]} mat={iron} round={0.02} line={2} />)}
      <Block at={[0, 1.24, 0]} size={[0.78, 0.16, 0.24]} mat={iron} round={0.03} line={2} />
      <Block at={[0, 1.27, 0.125]} size={[0.3, 0.07, 0.01]} mat={brass} line={1} />
      <Block at={[0, 1.02, 0]} size={[0.06, 0.32, 0.06]} mat={brass} line={1.2} />
      <Block at={[0, 0.84 - 0.05 * pull, 0]} size={[0.5, 0.05, 0.38]} mat={iron} round={0.01} line={1.5} />
      <Block at={[0.35, 0.64, 0]} size={[1.5, 0.05, 0.44]} mat={matte('#5a4636')} line={1.5} />
      <Block at={[0.85, 0.75, 0]} rot={[0, 0, 0.9]} size={[0.42, 0.02, 0.38]} mat={matte('#e8dfc8')} line={1.2} />
      <group position={[0.3, 0.98, 0.1]} rotation={[0, 0, -0.25 - 0.9 * pull]}>
        <Block at={[0.3, 0, 0]} size={[0.6, 0.035, 0.035]} mat={iron} line={1.2} />
        <Block at={[0.62, 0, 0]} size={[0.12, 0.05, 0.05]} mat={matte('#4a3020')} line={1} />
      </group>
    </group>
  );
};

/** The shop: brick walls, a window throwing sunlight across the floor, the press, type cases, sheets drying on lines. */
const PressShop: React.FC<{sheet: THREE.Texture; light: string; pull: number}> = ({sheet, light, pull}) => {
  const t = useSeconds();
  const mats = useMemo(() => ({
    brick: matte('#ffffff', brick('#8e4b33')),
    floor: matte('#ffffff', planks('#6e4e34', 6)),
    wood: matte('#ffffff', planks('#5c3b24', 3)),
    frame: matte('#3a2618'),
    paper: matte('#efe7d4'),
    sheet: new THREE.MeshStandardMaterial({map: sheet, side: THREE.DoubleSide, roughness: 0.95}),
    cases: typeCase(),
  }), [sheet]);
  return (
    <>
      <Block at={[0, -0.05, 0]} size={[9, 0.1, 7]} mat={mats.floor} tile={1.6} line={0} cast={false} />
      {/* back wall with the window opening (x -0.6 to 1.6, y 0.8 to 2.1) */}
      <Block at={[-2.4, 1.3, -3]} size={[3.6, 2.6, 0.2]} mat={mats.brick} tile={1.2} line={1.5} />
      <Block at={[3.3, 1.3, -3]} size={[3.4, 2.6, 0.2]} mat={mats.brick} tile={1.2} line={1.5} />
      <Block at={[0.5, 0.4, -3]} size={[2.2, 0.8, 0.2]} mat={mats.brick} tile={1.2} line={1.5} />
      <Block at={[0.5, 2.35, -3]} size={[2.2, 0.5, 0.2]} mat={mats.brick} tile={1.2} line={1.5} />
      {[-0.6, 0.13, 0.87, 1.6].map((x) => <Block key={x} at={[x, 1.45, -2.95]} size={[0.05, 1.3, 0.08]} mat={mats.frame} line={1} />)}
      {[0.8, 1.23, 1.67, 2.1].map((y) => <Block key={y} at={[0.5, y, -2.95]} size={[2.2, 0.05, 0.08]} mat={mats.frame} line={1} />)}
      <Block at={[0.5, 0.78, -2.85]} size={[2.4, 0.05, 0.25]} mat={mats.wood} line={1.2} />
      <mesh position={[0.5, 1.5, -3.6]}><planeGeometry args={[4, 3]} /><meshBasicMaterial color={light} toneMapped={false} /></mesh>
      <Block at={[-4, 1.3, 0]} size={[0.2, 2.6, 7]} mat={mats.brick} tile={1.2} line={1.5} />
      <Block at={[0, 2.62, 0]} size={[9, 0.06, 7]} mat={mats.wood} tile={1.4} line={0} />
      {[-2.5, -0.5, 1.5, 3.5].map((x) => <Block key={x} at={[x, 2.5, 0]} size={[0.16, 0.18, 7]} mat={mats.frame} line={1.5} />)}
      <Shaft from={[0.5, 1.45, -2.9]} to={[1.3, 0.0, -0.2]} r={[0.6, 0.95]} color={light} opacity={0.12} motes={70} />
      <HandPress at={[-0.2, 0, -1.0]} pull={pull} />
      {/* type cases on a slanted stand at the left wall */}
      <Block at={[-3.35, 0.36, -1.2]} size={[0.6, 0.72, 1.6]} mat={mats.wood} tile={0.8} line={1.5} />
      <mesh position={[-3.3, 0.8, -1.2]} rotation={[0, Math.PI / 2, 0.45]} castShadow>
        <planeGeometry args={[1.5, 0.55]} /><meshStandardMaterial map={mats.cases} roughness={0.8} />
      </mesh>
      {/* table with stacks of fresh sheets */}
      <Block at={[2.1, 0.5, 0.1]} size={[1.3, 0.05, 0.65]} mat={mats.wood} tile={1} line={1.5} />
      {[[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]].map(([x, z]) => <Block key={`${x}${z}`} at={[2.1 + x, 0.24, 0.1 + z]} size={[0.05, 0.48, 0.05]} mat={mats.frame} line={1} />)}
      {[[1.75, 0.1, 0.06], [2.15, 0.05, 0.1], [2.5, 0.15, 0.04]].map(([x, z, h]) => <Block key={x} at={[x, 0.525 + h / 2, z]} size={[0.32, h, 0.44]} mat={mats.paper} line={1} />)}
      {/* drying lines with printed sheets */}
      {[-1.9, -1.3].map((z, row) => (
        <group key={z}>
          <Block at={[0, 2.05, z]} size={[7.8, 0.012, 0.012]} mat={mats.frame} line={0} />
          {Array.from({length: 9}, (_, i) => (
            <mesh key={i} position={[-3.3 + i * 0.75 + row * 0.35, 1.8, z]} rotation={[0.08 * Math.sin(t * 0.9 + i + row), 0.2 * row, 0]} material={mats.sheet} castShadow>
              <planeGeometry args={[0.34, 0.48]} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
};

/** Barcelona, 1889: López Jaena pulls the press; del Pilar reads the first sheet of La Solidaridad. */
export const SolidaridadScene: React.FC = () => {
  const img = useImages();
  const t = useSeconds();
  const k = useDolly();
  const pull = ramp(t, 1.4, 2.0) * (1 - ramp(t, 2.6, 3.4));
  const cam = mix3([-1.6, 1.0, 3.2], [0.4, 0.95, 2.8], k);
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [0.2, 0.95, -0.7]), aperture: 0.0018, maxblur: 0.007, bloom: 0.35, threshold: 0.95}} env={0.2} exposure={1.0}>
        <Sky color="#1c140f" />
        <hemisphereLight args={['#ffe2bc', '#3a2618', 0.55]} />
        <Sun pos={[2.5, 4.5, -8]} color="#ffe2b8" intensity={3.0} size={5} />
        <pointLight position={[1, 1.9, 1.6]} color="#ffd9a8" intensity={0.5} distance={5} />
        <PressShop sheet={img['archival/act2/la_solidaridad_1.jpg']} light="#fff1d8" pull={pull} />
        <Puppet cam={cam} at={[0.85, 0, -0.55]} who={LopezJaena} view="side" pose={layer(point(t, 0.6 + 0.3 * pull), breathe(t), {blink: blinks(t, 2.2, 5.1)})} />
        <Puppet cam={cam} at={[-1.05, 0, -0.35]} who={DelPilar} view="side" flip
          pose={layer({armL: [70, 40], holdL: {item: <Sheet />}, head: -6 + 4 * ramp(t, 3.5, 4.2)}, talk(t, 0.25 * ramp(t, 4.0, 4.6)), breathe(t, 0.4), {blink: blinks(t, 1.6, 4.4)})} />
        <Cam pos={cam} look={[0.0, 0.85, -0.7]} fov={36} />
      </Stage>
      <Overlay>
        <YearTag text="1889" />
        <Label x={96} y={150} align="left" text="La Solidaridad · Barcelona" size={42} delay={8} color="#f3e6c8" />
      </Overlay>
    </AbsoluteFill>
  );
};

/**
 * Ghent, 1891: grey northern daylight; Rizal checks a fresh sheet of the Fili at the press. Ventura, who paid for the
 * printing, appears on a card: the two are not known to have met in Ghent.
 */
export const GhentScene: React.FC = () => {
  const img = useImages();
  const t = useSeconds();
  const k = useDolly();
  const cam = mix3([1.9, 1.0, 3.0], [0.6, 0.98, 2.6], k);
  const card = ramp(t, 3.2, 3.8);
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [1.1, 0.95, -0.3]), aperture: 0.0018, maxblur: 0.007, bloom: 0.3, threshold: 0.95}} env={0.25} exposure={1.0}>
        <Sky color="#14161a" />
        <hemisphereLight args={['#dfe6ee', '#3a3430', 0.6]} />
        <Sun pos={[2.5, 4.5, -8]} color="#e6edf5" intensity={2.4} size={5} />
        <PressShop sheet={img['archival/act3/fili_1891.jpg']} light="#eef2f6" pull={0} />
        <Puppet cam={cam} at={[1.15, 0, -0.3]} who={Rizal} view="side" pose={layer({armL: [70, 40], holdL: {item: <Sheet />}, head: -7}, breathe(t), {blink: blinks(t, 2.4, 5.6)})} />
        <Cam pos={cam} look={[0.6, 0.85, -0.6]} fov={36} />
      </Stage>
      <Overlay>
        <YearTag text="1891" />
        <Label x={96} y={150} align="left" text="Ghent" size={46} delay={8} color="#f3e6c8" />
        <div style={{position: 'absolute', left: 96, top: 560, width: 300, height: 360, opacity: card, transform: `translateY(${(1 - card) * 30}px) rotate(-2deg)`,
          backgroundColor: '#efe6d0', border: '10px solid #fffaf0', boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>
          <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}><Group members={[{who: Ventura, x: 140, y: 335, s: 0.3}]} /></div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: -64, textAlign: 'center', fontFamily: F.label, fontWeight: 700, fontSize: 26, color: '#f3e6c8', textShadow: '0 2px 8px #000'}}>Valentín Ventura</div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: -96, textAlign: 'center', fontFamily: F.body, fontStyle: 'italic', fontSize: 22, color: '#e6d8bb', textShadow: '0 2px 8px #000'}}>paid for the printing</div>
        </div>
      </Overlay>
    </AbsoluteFill>
  );
};

// ---------- A3-4: Manila port at dusk, 1887 ----------

/** The Noli arrives as cargo: an open crate of books; then a guard, a governor and a priest step out of the dusk. */
export const PortScene: React.FC = () => {
  const A = useAssets(['props/steamer.glb']);
  const img = useImages();
  const t = useSeconds();
  const k = ramp(t, 2.6, 9.0);
  const cam = mix3([-2.05, 1.35, 4.0], [-1.0, 1.25, 6.6], k);
  const look = mix3([-2.0, 0.42, 2.55], [-2.1, 0.95, 1.4], k);
  const skin = useMemo(steamerSkin, []);
  const crateMat = useMemo(() => matte('#ffffff', planks('#a8814f', 4)), []);
  const cover = useMemo(() => new THREE.MeshStandardMaterial({map: img['archival/act3/noli_1887.jpg'], roughness: 0.9}), [img]);
  const step = (at: number) => ({opacity: ramp(t, at, at + 0.4), dark: 1 - ramp(t, at + 0.2, at + 0.9)});
  const who: [Character, number, number][] = [[CivilGuard, -3.0, 9.6], [Judge, -2.1, 11.1], [Friar, -1.2, 12.8]];
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, look), aperture: 0.0016, maxblur: 0.008, bloom: 0.45, threshold: 0.85}} env={0.18} exposure={0.95}>
        <Sky color="#e9a46a" fog={['#d9937a', 40, 230]} />
        <SkyDome top="#2b3256" mid="#c46e68" low="#f6aa60" sun={[-0.25, 0.04, -1]} sunSize={0.04} glow={1.6} sunColor="#ffc078" />
        <Clouds n={8} seed={33} y={[16, 44]} z={[-240, -140]} size={70} color="#ffb48c" />
        <Ridge z={-230} h={16} color="#6a5a78" haze="#d98f78" seed={8} peaks={0.8} />
        <hemisphereLight args={['#f0b58a', '#3a2a2a', 0.6]} />
        <Sun pos={[-3, 4, -12]} color="#ffb070" intensity={2.2} size={10} />
        <directionalLight position={[4, 3, 8]} color="#7f8fc0" intensity={0.45} />
        <Set g={A['props/steamer.glb']} ink={2} skin={skin} hide={STEAMER_HIDE} />
        <Sea y={-0.85} z={-125} size={[520, 250]} color="#4a5f80" amp={0.7} />
        <Smoke at={[-1, 6.5, -2.6]} wind={[0.9, 0, -0.35]} rise={0.8} size={1.5} n={14} life={6} color="#9a8a8a" opacity={0.55} />
        {/* lamp post */}
        <Block at={[-3.9, 0.8, 2.6]} size={[0.07, 1.6, 0.07]} mat={matte('#232326')} line={1.5} />
        <Block at={[-3.9, 1.68, 2.6]} size={[0.2, 0.24, 0.2]} mat={matte('#232326', undefined, 0.4)} line={1.2} />
        <Flame at={[-3.9, 1.6, 2.6]} size={0.14} light={2.4} range={6} color="#ffb060" />
        {/* crates: a stack, and one open with the books */}
        {[[-3.0, 0.3, 3.3], [-2.4, 0.3, 3.4], [-2.7, 0.9, 3.35], [-0.9, 0.3, 3.0]].map(([x, y, z], i) => <Block key={i} at={[x, y, z]} size={[0.6, 0.6, 0.6]} mat={crateMat} tile={0.6} line={2} />)}
        <group position={[-2.0, 0, 2.55]}>
          <Block at={[0, 0.03, 0]} size={[0.7, 0.06, 0.5]} mat={crateMat} tile={0.6} line={1.5} />
          {[[0, -0.24, 0.7, 0.02], [0, 0.24, 0.7, 0.02]].map(([x, z, w, d], i) => <Block key={i} at={[x, 0.22, z]} size={[w, 0.4, d]} mat={crateMat} tile={0.6} line={1.5} />)}
          {[-0.34, 0.34].map((x) => <Block key={x} at={[x, 0.22, 0]} size={[0.02, 0.4, 0.5]} mat={crateMat} tile={0.6} line={1.5} />)}
          {Array.from({length: 6}, (_, i) => (
            <group key={i} position={[-0.2 + (i % 3) * 0.2, 0.3 + Math.floor(i / 3) * 0.02, -0.1 + Math.floor(i / 3) * 0.2]} rotation={[0, 0.05 * ((i % 2) * 2 - 1), 0]}>
              <Block at={[0, 0, 0]} size={[0.16, 0.05, 0.22]} mat={matte('#4a3a2a')} line={1} />
              <mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]} material={cover}><planeGeometry args={[0.15, 0.21]} /></mesh>
            </group>
          ))}
          <Block at={[0.5, 0.25, 0.12]} rot={[0, 0.3, -1.25]} size={[0.7, 0.03, 0.52]} mat={crateMat} tile={0.6} line={1.5} />
        </group>
        {who.map(([w, x, at]) => <Puppet key={x} cam={cam} at={[x, 0, 1.3 - (x === -2.1 ? 0.15 : 0)]} who={w} view="front" {...step(at)} pose={breathe(t, x)} />)}
        <Cam pos={cam} look={look} fov={36} />
      </Stage>
      <Overlay>
        <YearTag text="1887" />
        <Label x={96} y={150} align="left" text="Manila" size={46} delay={8} color="#f3e6c8" />
        <div style={{position: 'absolute', left: 1824, top: 200}}>
          {['Civil guards', 'Provincial governors', 'Parish priests'].map((text, i) => (
            <Label key={text} x={0} y={i * 74} text={text} size={44} align="right" delay={Math.round([9.6, 11.1, 12.8][i] * 30)} color="#f3e6c8" />
          ))}
        </div>
      </Overlay>
    </AbsoluteFill>
  );
};

// ---------- A4-5: the Katipunan at dawn; Valenzuela and Rizal on the beach at Dapitan ----------

const kkkTex = () => paint('kkk', (g, r, w, h) => {
  g.fillStyle = '#b3241d';
  g.fillRect(0, 0, w, h);
  // three bold block capitals drawn as shapes, so no font can turn them into small k's
  g.fillStyle = '#ffffff';
  const kh = h * 0.46, kw = kh * 0.72, st = kh * 0.2, y0 = (h - kh) / 2;
  for (let i = 0; i < 3; i++) {
    const x0 = w / 2 + (i - 1) * kw * 1.35 - kw / 2;
    g.fillRect(x0, y0, st, kh);
    g.beginPath();
    g.moveTo(x0 + st, y0 + kh * 0.5);
    g.lineTo(x0 + kw - st * 0.2, y0);
    g.lineTo(x0 + kw + st * 0.9, y0);
    g.lineTo(x0 + st * 1.9, y0 + kh * 0.5);
    g.lineTo(x0 + kw + st * 0.9, y0 + kh);
    g.lineTo(x0 + kw - st * 0.2, y0 + kh);
    g.closePath();
    g.fill();
  }
}, 512, 320);

/** August 1896: before a red KKK flag at dawn, Bonifacio and his men raise their fists. No fighting is shown. */
export const KatipunanScene: React.FC = () => {
  const t = useSeconds();
  const k = useDolly();
  const cam = mix3([0.2, 0.8, 4.6], [0, 0.9, 3.7], k);
  const up = ramp(t, 1.2, 1.7);
  // both arms up and out in a V (the cry), clear of the big head; one arm alone read as a salute (lessons.md)
  const fist = (i: number): Pose => layer(breathe(t, i * 0.3), {armL: [135 * up, 0], armR: [135 * up, 0], blink: blinks(t, 2.6 + i * 0.4)});
  const men: [Character, number, number][] = [[Katipunero, -2.5, -0.9], [KatipuneroHat, -1.25, -1.25], [Bonifacio, 0, -1.45], [KatipuneroHat, 1.25, -1.25], [Katipunero, 2.5, -0.95]];
  const flag = useMemo(kkkTex, []);
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [0, 1.1, -1.4]), aperture: 0.0012, maxblur: 0.006, bloom: 0.5, threshold: 0.8}} env={0.15} exposure={0.95}>
        <Sky color="#e88a52" fog={['#c46a4c', 30, 180]} />
        <SkyDome top="#262a4e" mid="#bc4f3c" low="#f3a54c" sun={[-0.2, 0.03, -1]} sunSize={0.05} glow={1.8} sunColor="#ffb25a" />
        <Clouds n={7} seed={51} y={[12, 34]} z={[-220, -130]} size={70} color="#ff9f78" />
        <Ridge z={-200} h={20} color="#5a3a4c" haze="#c8604a" seed={18} peaks={0.9} />
        <Ridge z={-90} h={7} color="#2a1e26" haze="#7a3a36" seed={4} trees={0.6} />
        <hemisphereLight args={['#f0a070', '#2a1a1a', 0.55]} />
        <Sun pos={[-2, 3, -10]} color="#ffa860" intensity={2.0} size={6} />
        <directionalLight position={[2, 3, 6]} color="#ffcf9a" intensity={0.6} />
        <Block at={[0, -0.05, -20]} size={[200, 0.1, 60]} mat={matte('#ffffff', ground('#8a7a4a', 500))} tile={3} line={0} cast={false} />
        <Flag at={[0.35, 0, -2.6]} tex={flag} w={1.3} h={0.8} pole={2.6} />
        {[-3.4, 3.4].map((x, i) => (
          <group key={x}>
            <Block at={[x, 0.7, -1.9]} size={[0.06, 1.4, 0.06]} mat={matte('#3a2a1c')} line={1.2} />
            <Flame at={[x, 1.42, -1.9]} size={0.42} light={2.2} range={7} seed={i} />
          </group>
        ))}
        <Flurry box={[[-3.2, 1.3, -2.4], [3.2, 4, -1.4]]} n={50} speed={0.5} color="#ffb060" size={0.025} up glow />
        {men.map(([who, x, z], i) => <Puppet key={i} cam={cam} at={[x, 0, z]} who={who} view="front" pose={fist(i)} />)}
        <Cam pos={cam} look={[0, 1.15, -1.4]} fov={38} />
      </Stage>
      <Overlay>
        <YearTag text="1896" />
        <Label x={96} y={150} align="left" text="The Katipunan" size={46} delay={8} color="#f3e6c8" />
      </Overlay>
    </AbsoluteFill>
  );
};

/** A nipa hut on stilts: bamboo posts, a plank floor, woven walls, a door, a thatched roof. */
const NipaHut: React.FC<{at: V3; rot?: number; s?: number}> = ({at, rot = 0, s = 1}) => (
  <group position={at} rotation={[0, rot, 0]} scale={s}>
    {[[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]].map(([x, z]) => <Block key={`${x}${z}`} at={[x, 0.35, z]} size={[0.08, 0.7, 0.08]} mat={matte('#9a8458')} line={1.2} />)}
    <Block at={[0, 0.74, 0]} size={[2.1, 0.08, 1.7]} mat={matte('#ffffff', planks('#8a6a40', 4))} tile={1} line={1.5} />
    <Block at={[0, 1.2, 0]} size={[1.9, 0.85, 1.5]} mat={matte('#ffffff', weave('#c2a36c', '#a98b58'))} tile={0.7} line={1.8} />
    <Block at={[0.3, 1.12, 0.76]} size={[0.45, 0.65, 0.03]} mat={matte('#3a2a1a')} line={1} />
    <group position={[0, 1.6, 0]}><Solid geo={gable(2.5, 2.2, 1.1, 1.2)} mat={matte('#ffffff', thatch('#8f6d3f'))} line={2} /></group>
  </group>
);

/** "...bought sixteen hectares in Talisay, ran a farm": the camera rises over his huts and fields above the bay. */
export const TalisayScene: React.FC = () => {
  const t = useSeconds();
  const k = useDolly();
  const cam = mix3([-2.4, 1.3, 6.2], [0.6, 3.0, 7.2], k);
  const look = mix3([-0.6, 1.1, -2], [-0.3, 1.0, -4], k);
  const card = ramp(t, 1.2, 1.8);
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, look), aperture: 0.0012, maxblur: 0.006, bloom: 0.35, threshold: 0.95}} env={0.3} exposure={1.0}>
        <Sky color="#f1dcb6" fog={['#ecd8b8', 40, 260]} />
        <SkyDome top="#4a7bb5" mid="#a7c7e0" low="#f6dcb0" sun={[0.5, 0.18, -1]} sunSize={0.03} glow={1.3} sunColor="#ffe2b0" />
        <Clouds n={9} seed={91} y={[16, 44]} z={[-250, -150]} size={75} color="#fff6ea" />
        <Ridge z={-220} h={18} color="#7f90ae" haze="#e7d6bd" seed={41} peaks={0.7} />
        <hemisphereLight args={['#ffe8c4', '#6a5a3a', 0.75]} />
        <Sun pos={[7, 6, -5]} color="#ffe0b0" intensity={2.6} size={12} />
        <Sea y={-0.4} z={-120} size={[600, 200]} color="#1f82c4" shallow="#44c4c6" amp={0.35} facet={1.2} />
        <Block at={[0, -0.05, -6]} size={[120, 0.1, 30]} mat={matte('#ffffff', ground('#649f3f', 400))} tile={3} line={0} cast={false} />
        <Block at={[-0.3, 0.01, -2]} size={[1.1, 0.04, 16]} mat={matte('#ffffff', ground('#b59a6c'))} tile={1.5} line={0} cast={false} />
        <Cane x={[0.8, 9]} z={[-9, -1]} h={1.1} gap={0.7} seed={7} />
        <Cane x={[-12, -2.5]} z={[-14, -8]} h={1.0} gap={0.7} seed={8} />
        <NipaHut at={[-3.2, 0, -3.4]} rot={0.4} />
        <NipaHut at={[-6.2, 0, -6.4]} rot={0.2} s={1.15} />
        <NipaHut at={[3.6, 0, -11]} rot={-0.3} />
        {[[-8.5, -3, 7, 1, 61], [-1.6, -10, 7.5, -0.8, 62], [6.5, -14, 6.5, 0.9, 63], [-11, -10, 8, -1, 64], [9.5, -6, 7, 0.7, 65]].map(([x, z, h, l, sd]) => <Palm key={sd} at={[x, 0, z]} h={h} lean={l} seed={sd} dir={sd} />)}
        <Birds from={[-24, 9, -30]} vel={[2.2, 0.1, 0.3]} n={5} size={0.6} start={0.8} />
        <Puppet cam={cam} at={[-0.3, 0, 1.6 - 0.7 * t]} who={Rizal} view="back" pose={layer(breathe(t), {y: -10 * Math.abs(Math.sin(t * 6))})} />
        <Cam pos={cam} look={look} fov={38} />
      </Stage>
      <Overlay>
        <Label x={96} y={150} align="left" text="Talisay, Dapitan" size={46} delay={8} />
        <div style={{position: 'absolute', left: 1330, top: 640, opacity: card, transform: `translateY(${(1 - card) * 24}px) rotate(-1.5deg)`, padding: '14px 30px', backgroundColor: '#f1e7cf', boxShadow: '0 12px 30px rgba(0,0,0,0.35)', fontFamily: F.title, fontWeight: 700, fontSize: 44, color: C.ink}}>16 hectares</div>
      </Overlay>
    </AbsoluteFill>
  );
};

/** Dapitan, 1896: Valenzuela asks; Rizal answers. The three things they lacked are struck out as they are named. */
export const BeachScene: React.FC = () => {
  const t = useSeconds();
  const k = useDolly();
  const frame = Math.round(t * 30);
  const cam = mix3([-1.4, 1.1, 3.3], [0.9, 1.0, 3.0], k);
  const turn = (first: boolean) => clamp01(0.5 + (first ? 1.6 : -1.6) * Math.sin((Math.PI * t) / 1.9));
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [0, 1.0, 0]), aperture: 0.0016, maxblur: 0.007, bloom: 0.45, threshold: 0.9}} env={0.25} exposure={0.95}>
        <Sky color="#f3c895" fog={['#f0c79c', 40, 240]} />
        <SkyDome top="#4f74ad" mid="#e3b088" low="#ffd69c" sun={[0.08, 0.07, -1]} sunSize={0.04} glow={1.5} sunColor="#ffd08a" />
        <Clouds n={8} seed={71} y={[14, 40]} z={[-240, -140]} size={70} color="#ffe0bf" />
        <Ridge z={-230} h={18} color="#7d7fa0" haze="#efc39f" seed={22} peaks={0.7} />
        <hemisphereLight args={['#ffe1b8', '#6a5a40', 0.7]} />
        <Sun pos={[6, 3.5, -12]} color="#ffc98a" intensity={2.6} size={8} />
        <directionalLight position={[-3, 4, 6]} color="#a8b8e0" intensity={0.5} />
        <Block at={[0, -0.05, -2]} size={[200, 0.1, 14]} mat={matte('#ffffff', ground('#dcc597'))} tile={2} line={0} cast={false} />
        <Sea y={0.0} z={-128} size={[600, 240]} color="#1f80c0" shallow="#46c8c4" amp={0.4} facet={1.2} />
        <Block at={[0, 0.01, -9.05]} size={[200, 0.04, 0.4]} mat={matte('#f6f2e8')} line={0} cast={false} />
        {/* a nipa hut on stilts at the left */}
        <NipaHut at={[-4.2, 0, -2.6]} rot={0.5} />
        {[[-6.5, -4, 6, 1, 81], [-2.6, -6.5, 7, -0.9, 82], [3.6, -5.5, 6.5, 0.8, 83], [6.5, -3.6, 5.5, -1, 84], [10, -6.5, 7, 0.9, 85]].map(([x, z, h, l, s]) => <Palm key={s} at={[x, 0, z]} h={h} lean={l} seed={s} dir={s} />)}
        <Birds from={[-20, 8, -30]} vel={[2.0, 0.1, 0.2]} n={5} size={0.6} />
        <Puppet cam={cam} at={[-0.6, 0, 0]} who={Valenzuela} view="side" flip pose={layer(talk(t, 0.7 * turn(true)), breathe(t), {blink: blinks(t, 1.4, 4.2)})} />
        <Puppet cam={cam} at={[0.6, 0, 0]} who={Rizal} view="side" pose={layer(talk(t, turn(false)), breathe(t, 0.4), {blink: blinks(t, 2.6, 5.3)})} />
        <Cam pos={cam} look={[0, 0.95, 0]} fov={34} />
      </Stage>
      <Overlay>
        <Label x={96} y={150} align="left" text="Dapitan, 1896" size={46} delay={8} />
        <div style={{position: 'absolute', left: 1500, top: 120, transform: 'scale(0.8)', transformOrigin: '0 0'}}>
          {(['Weapons', 'Ships', 'Funds'] as const).map((word, i) => {
            const at = [88, 106, 142][i];
            const show = interpolate(frame, [at, at + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            const strike = interpolate(frame, [at + 10, at + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (
              <div key={word} style={{position: 'relative', marginBottom: 22, padding: '14px 34px', backgroundColor: '#f1e7cf', boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
                opacity: show, transform: `translateX(${(1 - show) * 40}px) rotate(${[-2, 1.5, -1][i]}deg)`, fontFamily: F.title, fontWeight: 700, fontSize: 48, color: C.ink}}>
                {word}
                <div style={{position: 'absolute', left: 20, top: '52%', height: 6, width: `${strike * 85}%`, backgroundColor: C.red, borderRadius: 3}} />
              </div>
            );
          })}
        </div>
      </Overlay>
    </AbsoluteFill>
  );
};

// ---------- A5-5: a classroom today ----------

const chalk = () => paint('chalkboard', (g, r, w, h) => {
  g.fillStyle = '#2e4a3c';
  g.fillRect(0, 0, w, h);
  blotches(g, r, w, h, 30, '#4f6a5c', '#22382d', 0.25);
  g.fillStyle = 'rgba(245,245,235,0.88)';
  g.font = `italic 400 ${h * 0.12}px ${F.body}`;
  ['Reading a source:', 'Who wrote it?', 'When, and why?', 'What is the evidence?'].forEach((line, i) => g.fillText(line, w * 0.07, h * (0.22 + i * 0.2)));
}, 1024, 512);

/** A school armchair: seat, back and a writing arm, and a phone on the arm that lights up at `glow`. */
const Armchair: React.FC<{at: V3; glow: number}> = ({at, glow}) => {
  const wood = matte('#9a6a3c', undefined, 0.6);
  return (
    <group position={at}>
      <Block at={[0, 0.25, 0]} size={[0.3, 0.03, 0.3]} mat={wood} line={1.2} />
      <Block at={[0.15, 0.4, 0]} size={[0.03, 0.26, 0.3]} mat={wood} line={1.2} />
      {[[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]].map(([x, z]) => <Block key={`${x}${z}`} at={[x, 0.125, z]} size={[0.025, 0.25, 0.025]} mat={matte('#3a3a3e')} line={0.8} />)}
      <Block at={[-0.05, 0.41, 0.17]} size={[0.34, 0.02, 0.12]} mat={wood} line={1.2} />
      <mesh position={[-0.1, 0.425, 0.17]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.07, 0.13]} />
        <meshBasicMaterial color={glow > 0.01 ? '#cfe4ff' : '#111215'} toneMapped={glow < 0.01} transparent opacity={0.4 + 0.6 * glow} />
      </mesh>
    </group>
  );
};

/** The class reads at the board; then, one by one, phones light up on the desks. */
export const ClassroomScene: React.FC = () => {
  const t = useSeconds();
  const k = useDolly();
  const cam = mix3([1.1, 1.1, 3.3], [0.6, 1.05, 2.9], k);
  const mats = useMemo(() => ({
    lower: matte('#ffffff', plaster('#6b927a')),
    upper: matte('#ffffff', plaster('#efe6cf')),
    floor: matte('#ffffff', tiles('#d6cfbd', '#c5bca6', 4), 0.6),
    board: matte('#ffffff', chalk(), 0.9),
    frame: matte('#7a5232'),
    ceiling: matte('#f2eee4'),
  }), []);
  const seats: V3[] = [[0.0, 0, -1.2], [0.8, 0, -1.2], [1.6, 0, -1.2], [0.0, 0, -0.2], [0.8, 0, -0.2], [1.6, 0, -0.2]];
  const kids = [PupilBoy, PupilGirl, PupilBoy, PupilGirl, PupilBoy, PupilGirl];
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [-0.3, 0.7, -0.6]), aperture: 0.0016, maxblur: 0.007, bloom: 0.1, threshold: 1.4}} env={0.2} exposure={0.85}>
        <Sky color="#f4f1e8" />
        <hemisphereLight args={['#f4f1e8', '#7a6a58', 0.7]} />
        <Sun pos={[1.5, 5, -9]} color="#fff0d8" intensity={2.6} size={6} />
        <Block at={[0, -0.05, 0]} size={[8, 0.1, 7]} mat={mats.floor} tile={0.8} line={0} cast={false} />
        {/* board wall at the left; window wall at the back with louvred windows letting in the sun */}
        <Block at={[-2.6, 0.5, 0]} size={[0.12, 1.0, 7]} mat={mats.lower} tile={1.5} line={1.5} />
        <Block at={[-2.6, 1.75, 0]} size={[0.1, 1.5, 7]} mat={mats.upper} tile={1.5} line={1.5} />
        <Block at={[-2.52, 1.3, -0.5]} size={[0.05, 0.95, 2.1]} mat={mats.frame} line={1.5} />
        <mesh position={[-2.49, 1.3, -0.5]} rotation={[0, Math.PI / 2, 0]} material={mats.board}><planeGeometry args={[2.0, 0.85]} /></mesh>
        {[[-1.7, 0.5, 2.2, 1.0], [-1.7, 2.2, 2.2, 0.4]].map(([x, y, w, h], i) => <Block key={i} at={[x, y, -2.5]} size={[w, h, 0.12]} mat={i ? mats.upper : mats.lower} tile={1.5} line={1.5} />)}
        {/* pillars a hair deeper than the wall under the windows, so their faces never share a plane (z-fighting) */}
        {[0.2, 2.1].map((x) => <Block key={x} at={[x, 1.25, -2.5]} size={[0.5, 2.5, 0.16]} mat={mats.upper} tile={1.5} line={1.5} />)}
        <Block at={[2.9, 1.25, -2.5]} size={[1.1, 2.5, 0.16]} mat={mats.upper} tile={1.5} line={1.5} />
        {[-0.6 + 0, 1.15].map((x) => (
          <group key={x}>
            <Block at={[x, 0.5, -2.5]} size={[1.4, 1.0, 0.12]} mat={mats.lower} tile={1.5} line={1.5} />
            <Block at={[x, 2.2, -2.5]} size={[1.4, 0.4, 0.12]} mat={mats.upper} tile={1.5} line={1.5} />
            {Array.from({length: 7}, (_, i) => <Block key={i} at={[x, 1.08 + i * 0.1, -2.5]} rot={[0.5, 0, 0]} size={[1.3, 0.008, 0.11]} mat={matte('#d8e8ec', undefined, 0.15, {transparent: true, opacity: 0.6})} line={0} />)}
            <Shaft from={[x, 1.4, -2.45]} to={[x - 0.9, 0, -1.9]} r={[0.4, 0.6]} color="#fff3d8" opacity={0.05} motes={20} />
          </group>
        ))}
        <mesh position={[0, 1.5, -3.4]}><planeGeometry args={[8, 3]} /><meshBasicMaterial color="#f6f4ea" toneMapped={false} /></mesh>
        <Block at={[0, 2.45, 0]} size={[8, 0.06, 7]} mat={mats.ceiling} line={0} />
        {[[-0.3, -0.5], [1.4, 0.4]].map(([x, z], i) => (
          <group key={i} position={[x, 2.3, z]}>
            <Block at={[0, 0.07, 0]} size={[0.03, 0.14, 0.03]} mat={matte('#e8e4da')} line={1} />
            <group rotation={[0, t * 1.6 + i, 0]}>
              {[0, 1, 2].map((b) => <Block key={b} rot={[0, (b * 2 * Math.PI) / 3, 0]} at={[0, 0, 0]} size={[0.75, 0.012, 0.08]} mat={matte('#f1ede4')} line={1} />)}
            </group>
          </group>
        ))}
        {seats.map((at, i) => <Armchair key={i} at={at} glow={ramp(t, 5.3 + i * 0.35, 5.6 + i * 0.35)} />)}
        {seats.map((at, i) => <Puppet key={i} cam={cam} at={at} who={kids[i]} view="side" pose={layer(SIT, {head: -2 - 10 * ramp(t, 5.4 + i * 0.35, 5.9 + i * 0.35)}, breathe(t, i * 0.3))} />)}
        <Puppet cam={cam} at={[-1.5, 0, -1.1]} who={Teacher} view="side" flip={false} pose={layer(point(t, ramp(t, 0.5, 1.0) * (1 - ramp(t, 5.0, 5.6))), breathe(t), {blink: blinks(t, 2.0, 4.4)})} />
        <Cam pos={cam} look={[-0.8, 0.85, -1.0]} fov={40} />
      </Stage>
      <Overlay />
    </AbsoluteFill>
  );
};

// ---------- A1-1: Calamba, cane fields and the family's books ----------

/** A bahay na bato: a stone ground floor, a wooden upper floor with a band of sliding capiz windows, a tiled roof. */
const BahayNaBato: React.FC<{at: V3; rot?: number}> = ({at, rot = 0}) => {
  const m = useMemo(() => ({
    stone: matte('#ffffff', stone('#b9aa8a', 6)),
    wood: matte('#ffffff', planks('#6a4a2e', 8)),
    capiz: matte('#ffffff', capiz(), 0.7),
    roof: matte('#ffffff', roofTiles('#9a4a32')),
    dark: matte('#2a1d14'),
    trim: matte('#4a3020'),
  }), []);
  return (
    <group position={at} rotation={[0, rot, 0]}>
      <Block at={[0, 1.2, 0]} size={[7, 2.4, 5]} mat={m.stone} tile={1.4} line={2} />
      <Block at={[0, 0.95, 2.51]} size={[1.4, 1.9, 0.04]} mat={m.dark} line={1.5} />
      {[-2.4, 2.4].map((x) => <Block key={x} at={[x, 1.4, 2.51]} size={[0.7, 0.7, 0.04]} mat={m.dark} line={1.2} />)}
      <Block at={[0, 3.45, 0]} size={[7.6, 2.1, 5.6]} mat={m.wood} tile={1} line={2} />
      {Array.from({length: 6}, (_, i) => <Block key={i} at={[-3.1 + i * 1.24, 3.6, 2.81]} size={[1.12, 1.2, 0.04]} mat={m.capiz} tile={0.6} line={1.2} />)}
      <Block at={[0, 2.78, 2.82]} size={[7.4, 0.3, 0.04]} mat={m.trim} line={1} />
      <group position={[0, 4.5, 0]} rotation={[0, Math.PI / 2, 0]}><Solid geo={gable(6.6, 8.4, 2.0, 1.4)} mat={m.roof} line={2} /></group>
    </group>
  );
};

/** "They rented large tracts of sugar land...": the camera rises out of the cane to the house, Makiling behind. */
export const CalambaScene: React.FC = () => {
  const t = useSeconds();
  const k = useDolly();
  const cam = mix3([0.9, 1.35, 5.6], [-0.3, 3.4, 7.4], k);
  const look = mix3([-1.2, 1.9, -12], [-1.2, 2.4, -14], k);
  const field = useMemo(() => ({
    soil: matte('#ffffff', ground('#6f8f3c', 300)),
    road: matte('#ffffff', ground('#b39a6c')),
  }), []);
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [-1, 2, -11]), aperture: 0.0014, maxblur: 0.008, bloom: 0.3, threshold: 0.95}} env={0.3} exposure={1.0}>
        <Sky color="#dfe8ee" fog={['#dfe6e4', 40, 270]} />
        <SkyDome top="#4f84c0" mid="#9cc2e2" low="#eedfc2" sun={[0.62, 0.16, -1]} sunSize={0.03} glow={1.2} />
        <Clouds n={11} seed={12} y={[18, 46]} z={[-260, -150]} size={80} color="#ffffff" />
        <Ridge z={-250} h={16} color="#7e93ab" haze="#dfe4e2" seed={31} peaks={0.6} />
        <Ridge z={-160} h={40} w={260} x={-40} color="#4f6f7c" haze="#c3d3d0" seed={9} peaks={0.5} taper />
        <Ridge z={-90} h={5} color="#4f6a44" haze="#b9c9b4" seed={6} trees={0.9} />
        <hemisphereLight args={['#e8f0ff', '#6a6040', 0.7]} />
        <Sun pos={[9, 7, -6]} color="#fff0d6" intensity={2.6} size={14} />
        <Block at={[0, -0.05, -40]} size={[300, 0.1, 110]} mat={field.soil} tile={3} line={0} cast={false} />
        <Block at={[-1.0, 0.01, -6]} size={[1.3, 0.04, 26]} mat={field.road} tile={1.5} line={0} cast={false} />
        <Block at={[2, 0.0, -6.3]} size={[30, 0.04, 1.1]} mat={field.road} tile={1.5} line={0} cast={false} />
        <Cane x={[-36, -1.9]} z={[-60, -7.2]} seed={1} />
        <Cane x={[-0.1, 36]} z={[-60, -7.2]} seed={2} />
        <Cane x={[1.7, 9]} z={[-5.4, 6.4]} seed={3} />
        <BahayNaBato at={[-1.2, 0, -19]} />
        {[[-6.5, -17, 8, 1.1, 11], [4.4, -20.5, 9, -0.8, 12], [6.6, -16.5, 7, 0.9, 13], [-9.5, -22, 8.5, -1, 14], [-13, -15, 7.5, 0.8, 15], [12, -24, 8, -0.9, 16]].map(([x, z, h, l, s]) => <Palm key={s} at={[x, 0, z]} h={h} lean={l} seed={s} dir={s} />)}
        <Smoke at={[1.2, 6.2, -21]} wind={[0.4, 0, -0.1]} rise={0.6} size={0.9} n={10} life={6} color="#e6e2da" opacity={0.4} />
        <Birds from={[-24, 11, -40]} vel={[2.4, 0.15, 0.4]} n={6} size={0.7} start={1.5} />
        {[0, 1.6].map((lag, i) => (
          <Puppet key={i} cam={cam} at={[-0.7 - 0.75 * Math.max(0, t - lag), 0, -6.3]} who={Farmer} view="side" pose={layer(walk(Math.max(0, t - lag) * 0.75 / STRIDE), {blink: blinks(t, 2 + i, 4.4)})} />
        ))}
        {/* Doña Teodora and young Pepe on the road between the fields */}
        <Puppet cam={cam} at={[-1.25, 0, -9.2]} who={Teodora} view="front" pose={layer(breathe(t), {blink: blinks(t, 1.8, 4.6)})} />
        <Puppet cam={cam} at={[-0.72, 0, -9.0]} who={Pepe} view="front" pose={layer(breathe(t, 0.5), {head: 3 * Math.sin(t * 0.8), blink: blinks(t, 2.6, 5.2)})} />
        <Cam pos={cam} look={look} fov={36} />
      </Stage>
      <Overlay>
        <Label x={96} y={150} align="left" text="Calamba, Laguna" size={46} delay={8} color="#f3e6c8" />
      </Overlay>
    </AbsoluteFill>
  );
};

/** "...owned a home library of over a thousand books": a wall of shelves; young Pepe reads in the window light. */
export const LibraryScene: React.FC = () => {
  const t = useSeconds();
  const k = useDolly();
  const cam = mix3([-2.3, 1.15, 2.4], [0.9, 0.95, 2.1], k);
  const look = mix3([-1.9, 0.95, -1], [1.6, 0.7, -0.6], k);
  const m = useMemo(() => ({
    wall: matte('#ffffff', plaster('#e3d4b4')),
    floor: matte('#ffffff', planks('#5e402a', 6)),
    case: matte('#ffffff', planks('#3e2616', 3)),
    capiz: matte('#ffffff', capiz(), 0.9, {emissive: '#fff1d6', emissiveMap: capiz(), emissiveIntensity: 0.9}),
    beam: matte('#3a2416'),
  }), []);
  const SHELVES = [0.06, 0.36, 0.66, 0.96, 1.26, 1.56, 1.86, 2.16];
  const pepe: V3 = [2.05, 0.26 - 0.27 * Pepe.scale, -0.5];
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, look), aperture: 0.0016, maxblur: 0.006, bloom: 0.25, threshold: 1.1}} env={0.25} exposure={1.0}>
        <Sky color="#2a2019" />
        <hemisphereLight args={['#e5cfa6', '#3a2a1d', 0.8]} />
        <Sun pos={[4.5, 3.2, -4]} color="#ffe2b0" intensity={2.4} size={5} />
        <pointLight position={[2.4, 1.2, -1.0]} color="#ffd9a0" intensity={0.7} distance={3.5} decay={1.5} />
        <Block at={[0, -0.05, 0]} size={[10, 0.1, 6]} mat={m.floor} tile={1.6} line={0} cast={false} />
        <Block at={[-0.5, 1.3, -1.4]} size={[9, 2.6, 0.2]} mat={m.wall} tile={1.5} line={1.5} />
        <Block at={[3.3, 1.3, 0.2]} size={[0.2, 2.6, 3.4]} mat={m.wall} tile={1.5} line={1.5} />
        <Block at={[3.19, 1.45, -0.4]} size={[0.04, 1.2, 1.4]} mat={m.capiz} tile={0.6} line={1.5} />
        <Shaft from={[3.15, 1.45, -0.4]} to={[1.9, 0, -0.35]} r={[0.5, 0.85]} color="#ffe6bc" opacity={0.1} motes={60} />
        <Block at={[-0.5, 2.62, 0]} size={[9, 0.06, 6]} mat={m.beam} line={0} />
        {Array.from({length: 6}, (_, i) => {
          const x = -4.2 + i * 1.08;
          return (
            <group key={i}>
              <Block at={[x, 1.2, -1.2]} size={[1.06, 2.4, 0.04]} mat={m.case} tile={1} line={1} />
              {[-0.52, 0.52].map((dx) => <Block key={dx} at={[x + dx, 1.2, -1.06]} size={[0.04, 2.4, 0.32]} mat={m.case} tile={1} line={1.2} />)}
              {SHELVES.map((y) => <Block key={y} at={[x, y - 0.02, -1.06]} size={[1.04, 0.035, 0.3]} mat={m.case} tile={1} line={1} />)}
              <Books at={[x, 0, -1.05]} shelves={SHELVES} width={1.0} seed={40 + i} />
            </group>
          );
        })}
        <Block at={[2.05, 0.13, -0.5]} size={[0.5, 0.26, 0.3]} mat={matte('#ffffff', planks('#8a6440', 3))} tile={1} line={1.5} />
        <Puppet cam={cam} at={pepe} who={Pepe} view="side" flip
          pose={layer(SIT, {armL: [62, 46], holdL: {item: <Book />}, head: -12 + 2 * Math.sin(t * 0.7)}, breathe(t, 0.4), {blink: blinks(t, 1.7, 4.1)})} />
        <Cam pos={cam} look={look} fov={36} />
      </Stage>
      <Overlay />
    </AbsoluteFill>
  );
};

// ---------- A3-7: the lamp in the Fili ----------

/** The novel's lamp on a feast table: its flame swells as the narrator speaks of an explosion, then gutters out. */
export const LampScene: React.FC = () => {
  const t = useSeconds();
  const {durationInFrames, fps} = useVideoConfig();
  const T = durationInFrames / fps;
  const k = useDolly();
  const swell = ramp(t, 3.5, T - 2.2);
  const out = ramp(t, T - 1.6, T - 1.2);
  const lit = (1 + 1.4 * swell) * (1 - out);
  const cam = mix3([0, 1.3, 5.4], [0, 1.0, 1.15], k);
  const m = useMemo(() => ({
    floor: matte('#ffffff', planks('#3a2618', 6)),
    lower: matte('#ffffff', planks('#3c2618', 5)),
    upper: matte('#ffffff', wallpaper('#4a1f1f', '#5e2a28')),
    cloth: matte('#eee7da', undefined, 0.9),
    gold: matte('#c49a48', undefined, 0.3, {metalness: 0.7}),
    plate: matte('#f6f2ea', undefined, 0.3),
  }), []);
  const guests: [Character, number, number][] = [[StudentC, -1, -3.0], [Official, 1, -3.0], [Judge, -1, -1.9], [StudentD, 1, -1.9], [StudentMustache, -1, -0.2], [StudentBowler, 1, -0.2]];
  const PLATE = lathe([[0, 0], [0.09, 0.004], [0.12, 0.016], [0.125, 0.018]], 20);
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [0, 0.85, -1.1]), aperture: 0.002, maxblur: 0.008, bloom: 0.55 + 0.25 * swell * (1 - out), threshold: 0.85}} env={0.08} exposure={0.95}>
        <Sky color="#0b0807" />
        <hemisphereLight args={['#5a4030', '#120c08', 0.25]} />
        <Block at={[0, -0.05, 0]} size={[6, 0.1, 12]} mat={m.floor} tile={1.6} line={0} cast={false} />
        {[-2.2, 2.2].map((x) => (
          <group key={x}>
            <Block at={[x, 0.45, -1]} size={[0.1, 0.9, 10]} mat={m.lower} tile={1} line={1} />
            <Block at={[x, 1.85, -1]} size={[0.08, 1.9, 10]} mat={m.upper} tile={1.2} line={1} />
          </group>
        ))}
        <Block at={[0, 1.4, -5.6]} size={[4.4, 2.8, 0.1]} mat={m.upper} tile={1.2} line={1} />
        <Block at={[0, 0.46, -1.1]} size={[1.3, 0.04, 5.6]} mat={m.cloth} line={1.5} />
        <Block at={[0, 0.36, -1.1]} size={[1.34, 0.2, 5.64]} mat={m.cloth} line={1.5} />
        {guests.map(([, x, z]) => <Chair key={`${x}${z}`} at={[x * 0.92, 0, z]} rot={x < 0 ? 0 : Math.PI} />)}
        {guests.map(([, x, z]) => <Solid key={`p${x}${z}`} geo={PLATE} mat={m.plate} at={[x * 0.42, 0.48, z]} line={1} />)}
        {guests.map(([, x, z]) => <Solid key={`g${x}${z}`} geo={GLASS} mat={matte('#d8e6ea', undefined, 0.1, {transparent: true, opacity: 0.55})} at={[x * 0.42, 0.48, z - 0.2]} line={0.8} />)}
        {[-2.9, 0.6].map((z) => (
          <group key={z} position={[0, 0.48, z]}>
            <Solid geo={lathe([[0.07, 0], [0.06, 0.02], [0.015, 0.05], [0.012, 0.3], [0.02, 0.32], [0, 0.33]], 16)} mat={m.gold} line={1} />
            {[-0.12, 0, 0.12].map((dx) => <Flame key={dx} at={[dx, 0.36 + (dx ? 0 : 0.04), 0]} size={0.05} light={dx ? 0 : 0.6 * (1 - 0.6 * out)} range={3} seed={Math.round(z * 10 + dx * 100)} />)}
            <Block at={[0, 0.3, 0]} size={[0.26, 0.015, 0.015]} mat={m.gold} line={0.8} />
          </group>
        ))}
        {/* the lamp: a gilt stand, a glass globe lit from within, a chimney */}
        <group position={[0, 0.48, -1.1]}>
          <Solid geo={lathe([[0.13, 0], [0.12, 0.03], [0.05, 0.07], [0.035, 0.2], [0.07, 0.25], [0, 0.26]], 24)} mat={m.gold} line={1.4} />
          <mesh position={[0, 0.39, 0]}>
            <sphereGeometry args={[0.14, 32, 20]} />
            <meshStandardMaterial color="#f6dcb0" emissive="#ffb35c" emissiveIntensity={0.3 + 1.1 * lit} transparent opacity={0.88} roughness={0.2} />
          </mesh>
          <Solid geo={lathe([[0.045, 0.5], [0.03, 0.56], [0.03, 0.72], [0.04, 0.74], [0, 0.74]], 16)} mat={matte('#e9e2d4', undefined, 0.15, {transparent: true, opacity: 0.5})} line={0.8} />
          <Flame at={[0, 0.4, 0]} size={0.09 * lit} light={1.8 * lit} range={6} color="#ffb060" shadow />
          {out > 0 && <Smoke at={[0, 0.74, 0]} wind={[0, 0, 0]} rise={0.35} size={0.12} n={6} life={2.5} color="#8a8070" opacity={0.6 * (1 - ramp(t, T - 0.6, T))} />}
        </group>
        {guests.map(([who, x, z], i) => <Puppet key={i} cam={cam} at={[x * 0.95, 0, z]} who={who} view="side" flip={x < 0} dark={0.9} pose={layer(SIT, breathe(t, i * 0.4), {head: -4 + 3 * Math.sin(t * 0.5 + i)})} />)}
        <Cam pos={cam} look={[0, 0.82, -1.1]} fov={34} />
      </Stage>
      <Overlay>
        <YearTag text="1891" />
        <Label x={96} y={150} align="left" text="In the novel" size={40} delay={8} color="#f3e6c8" />
        <AbsoluteFill style={{backgroundColor: '#000', opacity: ramp(t, T - 0.9, T - 0.2)}} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ---------- A4-1: La Liga Filipina, then Fort Santiago ----------

/** Tondo, July 1892: Rizal reads the Liga's statutes to the founding members by lamplight. */
export const LigaScene: React.FC = () => {
  const img = useImages();
  const t = useSeconds();
  const k = useDolly();
  const cam = mix3([0.3, 2.0, 2.7], [0.15, 1.8, 2.0], k);
  const m = useMemo(() => ({
    wall: matte('#ffffff', plaster('#d6c6a2')),
    floor: matte('#ffffff', planks('#5a3c26', 6)),
    wood: matte('#ffffff', planks('#4a2f1c', 3)),
    capiz: matte('#6a6a74', capiz(), 0.9),
    statutes: new THREE.MeshStandardMaterial({map: img['archival/act4/liga_estatuto_1892.jpg'], roughness: 0.95}),
  }), [img]);
  const members: [Character, number, number][] = [[StudentC, -0.75, -1.85], [Official, 0.75, -1.85], [StudentD, -0.75, -1.0], [StudentMustache, 0.75, -1.0]];
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [0, 1.1, -2.85]), aperture: 0.0016, maxblur: 0.007, bloom: 0.45, threshold: 0.9}} env={0.1} exposure={1.0}>
        <Sky color="#120d0a" />
        <hemisphereLight args={['#c7a27a', '#1a120c', 0.35]} />
        <directionalLight position={[-3, 3, 1]} color="#6f86c8" intensity={0.25} />
        <Block at={[0, -0.05, -1]} size={[7, 0.1, 7]} mat={m.floor} tile={1.6} line={0} cast={false} />
        <Block at={[0, 1.3, -3.4]} size={[7, 2.6, 0.2]} mat={m.wall} tile={1.5} line={1.5} />
        <Block at={[-2.6, 1.3, -1]} size={[0.2, 2.6, 5]} mat={m.wall} tile={1.5} line={1.5} />
        {[-1.6, 1.6].map((x) => <Block key={x} at={[x, 1.45, -3.29]} size={[1.3, 1.1, 0.04]} mat={m.capiz} tile={0.6} line={1.5} />)}
        <Block at={[0, 2.62, -1]} size={[7, 0.06, 7]} mat={m.wood} line={0} />
        {[-1.8, -0.2, 1.4].map((z) => <Block key={z} at={[0, 2.52, z]} size={[7, 0.14, 0.16]} mat={m.wood} line={1.2} />)}
        {/* the table, its legs, the statutes and a candle */}
        <Block at={[0, 0.47, -1.45]} size={[0.95, 0.05, 2.3]} mat={m.wood} tile={1} line={1.5} />
        {[[-0.4, -2.5], [0.4, -2.5], [-0.4, -0.4], [0.4, -0.4]].map(([x, z]) => <Block key={`${x}${z}`} at={[x, 0.22, z]} size={[0.05, 0.44, 0.05]} mat={m.wood} line={1} />)}
        <mesh position={[0.05, 0.497, -2.25]} rotation={[-Math.PI / 2, 0, 0.12]} material={m.statutes}><planeGeometry args={[0.24, 0.34]} /></mesh>
        {[[-0.18, -1.3, 0.1], [0.2, -1.15, -0.2]].map(([x, z, r]) => <Block key={x} at={[x, 0.5, z]} rot={[0, r, 0]} size={[0.18, 0.004, 0.25]} mat={matte('#efe6cf')} line={0.8} />)}
        {members.map(([, x, z]) => <Chair key={`${x}${z}`} at={[x, 0, z]} rot={x < 0 ? 0 : Math.PI} />)}
        {/* the hanging oil lamp over the table */}
        <Block at={[0, 2.25, -1.45]} size={[0.012, 0.5, 0.012]} mat={matte('#222')} line={0} />
        <Solid geo={lathe([[0.02, 0], [0.16, -0.06], [0.2, -0.1], [0, -0.1]], 20)} mat={matte('#3a3a3e', undefined, 0.4, {side: THREE.DoubleSide})} at={[0, 2.02, -1.45]} line={1} />
        <Flame at={[0, 1.86, -1.45]} size={0.08} light={2.6} range={6} color="#ffbe70" shadow />
        {members.map(([who, x, z], i) => <Puppet key={i} cam={cam} at={[x * 1.03, 0, z]} who={who} view="side" flip={x < 0}
          pose={layer(SIT, breathe(t, i * 0.4), {head: 3 * Math.sin(t * 0.6 + i), blink: blinks(t, 1.8 + i * 0.5, 4 + i)})} />)}
        <Puppet cam={cam} at={[0, 0, -2.85]} who={Rizal} view="front" pose={layer(breathe(t), {head: 2.5 * Math.sin(t * 1.1), blink: blinks(t, 2.3, 5.1)})} />
        <Cam pos={cam} look={[0, 0.85, -2.2]} fov={34} />
      </Stage>
      <Overlay>
        <YearTag text="1892" />
        <Label x={96} y={150} align="left" text="La Liga Filipina · Tondo" size={42} delay={8} color="#f3e6c8" />
      </Overlay>
    </AbsoluteFill>
  );
};

/** "Three days later, he was arrested": the gate of Fort Santiago at night; the door swings shut. */
export const GateScene: React.FC = () => {
  const t = useSeconds();
  const cam = mix3([0.9, 1.4, 5.2], [0.6, 1.5, 4.4], clamp01(t / 3));
  const shut = ramp(t, 0.7, 1.8);
  const swing = 1.35 * (1 - shut * shut);
  const m = useMemo(() => ({
    wall: matte('#ffffff', stone('#8f8a7c', 7)),
    door: matte('#ffffff', planks('#4a3020', 7)),
    iron: matte('#1a1a1c', undefined, 0.5),
    ground: matte('#ffffff', stone('#6f6a5e', 10)),
  }), []);
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [0, 1.8, -6]), aperture: 0.0012, maxblur: 0.006, bloom: 0.5, threshold: 0.85}} env={0.08} exposure={1.0}>
        <Sky color="#0b1020" fog={['#141b30', 20, 120]} />
        <SkyDome top="#05070f" mid="#121a33" low="#24304f" sun={[-0.35, 0.4, -1]} sunColor="#e8ecf5" sunSize={0.018} glow={0.6} stars={1} />
        <hemisphereLight args={['#5a6a9a', '#0e0c0a', 0.35]} />
        <directionalLight position={[-6, 8, 4]} color="#a9b8e0" intensity={0.5} />
        <Block at={[0, -0.05, -2]} size={[60, 0.1, 30]} mat={m.ground} tile={1.4} line={0} cast={false} />
        <Solid geo={arcade(6, 6.4, 2.4, 1, 2.6, 2.8, 1.3)} mat={m.wall} at={[0, 0, -6]} line={2} />
        {[-1, 1].map((s) => <Block key={s} at={[s * 13, 3, -6]} size={[20, 6, 2.2]} mat={m.wall} tile={1.3} line={2} />)}
        {Array.from({length: 23}, (_, i) => <Block key={i} at={[-22 + i * 2, 6.75, -5.2]} size={[1.1, 0.9, 0.6]} mat={m.wall} tile={1.3} line={1.5} />)}
        {/* the courtyard beyond the gate, lit by a lantern */}
        <pointLight position={[0.5, 2.4, -9]} color="#ffb870" intensity={2.4} distance={8} decay={1.4} />
        <Puppet cam={cam} at={[0.4, 0, -8.6]} who={CivilGuard} view="front" dark={0.9} pose={breathe(t)} />
        {/* two door leaves hinged at the sides of the opening */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 1.3, 0, -7.1]} rotation={[0, s * swing, 0]}>
            <Block at={[-s * 0.65, 1.4, 0]} size={[1.28, 2.8, 0.12]} mat={m.door} tile={0.9} line={1.5} />
            {[0.5, 1.4, 2.3].map((y) => <Block key={y} at={[-s * 0.65, y, 0.07]} size={[1.2, 0.08, 0.02]} mat={m.iron} line={0.8} />)}
          </group>
        ))}
        {[-1, 1].map((s) => (
          <group key={s}>
            <Block at={[s * 2.1, 3.3, -4.75]} size={[0.06, 0.06, 0.3]} mat={m.iron} line={0.8} />
            <Flame at={[s * 2.1, 3.35, -4.55]} size={0.16} light={1.6} range={7} color="#ffb060" seed={s + 3} />
          </group>
        ))}
        <Cam pos={cam} look={[0, 2.0, -6]} fov={38} />
      </Stage>
      <Overlay>
        <YearTag text="1892" />
        <Label x={96} y={150} align="left" text="Fort Santiago, Manila" size={42} delay={8} color="#f3e6c8" />
      </Overlay>
    </AbsoluteFill>
  );
};

// ---------- O3: not an army, a medical school ----------

const anatomyBoard = () => paint('anatomy', (g, r, w, h) => {
  g.fillStyle = '#26332c';
  g.fillRect(0, 0, w, h);
  blotches(g, r, w, h, 30, '#3c4a42', '#1c2620', 0.25);
  g.strokeStyle = 'rgba(240,240,230,0.85)';
  g.fillStyle = 'rgba(240,240,230,0.85)';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.font = `italic 400 ${h * 0.13}px ${F.body}`;
  g.fillText('Anatomía', w * 0.06, h * 0.2);
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(w * 0.06, h * (0.34 + i * 0.1));
    g.lineTo(w * (0.3 + 0.18 * r()), h * (0.34 + i * 0.1));
    g.stroke();
  }
  // a chalk skeleton on the right half
  const cx = w * 0.75, top = h * 0.1, k = h * 0.8;
  const line = (pts: number[][]) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(cx + x * k, top + y * k) : g.moveTo(cx + x * k, top + y * k)));
    g.stroke();
  };
  g.beginPath();
  g.ellipse(cx, top + 0.07 * k, 0.055 * k, 0.07 * k, 0, 0, Math.PI * 2);
  g.stroke();
  line([[0, 0.14], [0, 0.55]]);
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.ellipse(cx, top + (0.2 + i * 0.05) * k, (0.1 - i * 0.008) * k, 0.025 * k, 0, 0, Math.PI);
    g.stroke();
  }
  line([[-0.1, 0.17], [0.1, 0.17]]);
  line([[-0.1, 0.17], [-0.14, 0.36], [-0.16, 0.52]]);
  line([[0.1, 0.17], [0.14, 0.36], [0.16, 0.52]]);
  line([[-0.08, 0.55], [0.08, 0.55], [0.05, 0.6], [-0.05, 0.6], [-0.08, 0.55]]);
  line([[-0.04, 0.6], [-0.06, 0.8], [-0.06, 1.0]]);
  line([[0.04, 0.6], [0.06, 0.8], [0.06, 1.0]]);
}, 1024, 512);

/** "He wasn't running away to start an army": shadow ranks fade, and daylight finds him at an anatomy lecture. */
export const MedicineScene: React.FC = () => {
  const t = useSeconds();
  const k = useDolly();
  const day = ramp(t, 2.8, 3.6);
  const cam = mix3([0.6, 1.25, 3.6], [0.25, 1.15, 2.7], k);
  const m = useMemo(() => ({
    lower: matte('#ffffff', planks('#4a2f1c', 5)),
    upper: matte('#ffffff', plaster('#e4d8bf')),
    floor: matte('#ffffff', planks('#6a4a30', 6)),
    board: matte('#ffffff', anatomyBoard(), 0.9),
    frame: matte('#3a2416'),
    brass: matte('#b8913e', undefined, 0.3, {metalness: 0.7}),
    window: new THREE.MeshStandardMaterial({color: '#fff4dc', emissive: '#fff1d6'}),
  }), []);
  m.window.emissiveIntensity = day;
  const ranks: [Character, number][] = [[Katipunero, -1.6], [KatipuneroHat, -0.8], [Katipunero, 0], [KatipuneroHat, 0.8], [Katipunero, 1.6]];
  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [0.7, 1.0, -1.2]), aperture: 0.0016, maxblur: 0.007, bloom: 0.35, threshold: 0.95}} env={0.05 + 0.2 * day} exposure={1.0}>
        <Sky color="#120d0a" />
        <hemisphereLight args={['#e5d6b8', '#3a2a1d', 0.12 + 0.6 * day]} />
        <Sun pos={[-5, 3.5, -1]} color="#fff0d6" intensity={2.6 * day} size={5} />
        <pointLight position={[0, 1.6, -2.3]} color="#ff5a3a" intensity={2.2 * (1 - day)} distance={6} decay={1.2} />
        <Block at={[0, -0.05, 0]} size={[8, 0.1, 8]} mat={m.floor} tile={1.6} line={0} cast={false} />
        <Block at={[0, 0.5, -2.7]} size={[8, 1.0, 0.12]} mat={m.lower} tile={1} line={1.5} />
        <Block at={[0, 1.8, -2.7]} size={[8, 1.6, 0.1]} mat={m.upper} tile={1.5} line={1.5} />
        <Block at={[0.2, 1.62, -2.62]} size={[3.1, 1.36, 0.05]} mat={m.frame} line={1.5} />
        <mesh position={[0.2, 1.62, -2.59]} material={m.board}><planeGeometry args={[2.95, 1.22]} /></mesh>
        <Block at={[-3.1, 1.3, 0]} size={[0.12, 2.6, 8]} mat={m.upper} tile={1.5} line={1.5} />
        {[-1.6, 0.6].map((z) => (
          <group key={z}>
            <Block at={[-3.03, 1.5, z]} size={[0.04, 1.6, 0.9]} mat={m.window} line={1.5} />
            {day > 0.01 && <Shaft from={[-3.0, 1.5, z]} to={[-1.2, 0, z + 0.6]} r={[0.45, 0.8]} color="#fff0d6" opacity={0.09 * day} motes={40} />}
          </group>
        ))}
        {/* the lecturer's table: books, a brass microscope */}
        <Block at={[0.7, 0.47, -1.2]} size={[1.5, 0.05, 0.7]} mat={m.frame} line={1.5} />
        {[[-0.68, -0.3], [0.68, -0.3], [-0.68, 0.3], [0.68, 0.3]].map(([x, z]) => <Block key={`${x}${z}`} at={[0.7 + x, 0.22, -1.2 + z]} size={[0.05, 0.44, 0.05]} mat={m.frame} line={1} />)}
        {[[0.2, 0.06, '#6e2a24'], [0.28, 0.05, '#2f4a3a'], [0.24, 0.07, '#2b3550']].map(([w, h, c], i) => <Block key={i} at={[0.25, 0.5 + 0.06 * i + (h as number) / 2, -1.3]} rot={[0, 0.2 * i, 0]} size={[w as number, h as number, 0.3]} mat={matte(c as string)} line={1} />)}
        <group position={[1.15, 0.5, -1.3]}>
          <Solid geo={lathe([[0.07, 0], [0.06, 0.02], [0.02, 0.04], [0.02, 0.1], [0, 0.1]], 16)} mat={m.brass} line={1} />
          <Block at={[0, 0.17, 0]} rot={[0, 0, 0.3]} size={[0.035, 0.18, 0.035]} mat={m.brass} line={1} />
          <Solid geo={lathe([[0.022, 0], [0.018, 0.16], [0.026, 0.17], [0, 0.17]], 12)} mat={m.brass} at={[0.04, 0.17, 0]} rot={[0, 0, 0.35]} line={1} />
        </group>
        {/* a front bench of the students' tier, near the lens */}
        <Block at={[0.3, 0.5, 1.15]} size={[3.6, 0.05, 0.4]} mat={m.lower} tile={1} line={1.5} />
        <Block at={[0.3, 0.25, 1.15]} size={[3.6, 0.5, 0.05]} mat={m.lower} tile={1} line={1.5} />
        {ranks.map(([who, x], i) => (
          <Puppet key={i} cam={cam} at={[x, 0, -1.9]} who={who} view="front" dark={1} opacity={1 - ramp(t, 2.6, 3.2)} pose={breathe(t, i * 0.3)} />
        ))}
        <Puppet cam={cam} at={[1.75, 0, -1.05]} who={Rizal} view="side" opacity={ramp(t, 3.0, 3.5)}
          pose={layer({armL: [62, 46], holdL: {item: <Book />}, head: -9 + 9 * ramp(t, 4.6, 5.2)}, breathe(t), {blink: blinks(t, 3.8, 5.6)})} />
        <Cam pos={cam} look={[0.45, 1.05, -1.6]} fov={38} />
      </Stage>
      <Overlay>
        <YearTag text="1882" delay={96} />
        <Label x={96} y={150} align="left" text="Madrid" size={46} delay={96} color="#f3e6c8" />
      </Overlay>
    </AbsoluteFill>
  );
};
