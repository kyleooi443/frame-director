import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import type {Character, Pose} from '../characters/Figure';
import {Pen, Pointer, Suitcase} from '../characters/held';
import type {View} from '../characters/ink';
import {SIT, blinks, breathe, idle, layer, point, pop, talk, walk, write} from '../characters/motions';
import {Paciano} from '../characters/Paciano';
import {Pepe} from '../characters/Pepe';
import {Rizal, YoungRizal} from '../characters/Rizal';
import {STUDENTS} from '../characters/Students';
import {Cutout} from '../look/Drawing';
import {Label, Vignette, YearTag} from '../ui';
import {Cam, Set, Sky, Stage, Sun, dist, useAssets, useSeconds} from './Stage3D';

type V3 = THREE.Vector3Tuple;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** 0 to 1 between two times in seconds, eased in and out. */
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
const clamp01 = (u: number) => Math.min(1, Math.max(0, u));
const mix3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** One slow camera move over the whole shot, eased like the drawn-character test (Easing.inOut(sin)). */
const useDolly = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return interpolate(frame, [0, durationInFrames - 1], [0, 1], {easing: Easing.inOut(Easing.sin)});
};
/** A step of the side-view walk is about 0.31 m for an adult (thigh plus shin 224 units, swing 24 degrees). */
const STRIDE = 0.61;

/**
 * A drawn character turned to face the camera, lit by the scene, casting a shadow. `at` is the feet.
 * `turn` squeezes the drawing sideways (1 = flat on): swap the view where it is thinnest, and the swap reads as a turn.
 */
const Puppet: React.FC<{cam: V3; at: V3; who: Character; view: View; pose?: Pose; flip?: boolean; sharpness?: number; turn?: number}> = ({cam, at, turn = 1, ...rest}) => (
  <group position={at} rotation={[0, Math.atan2(cam[0] - at[0], cam[2] - at[2]), 0]} scale={[turn, 1, 1]}>
    <Cutout {...rest} position={[0, 0, 0]} lit />
  </group>
);

const Overlay: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <Vignette strength={0.35} />
    {children}
  </AbsoluteFill>
);

// The near hand in the side view, so the case is not hidden behind the body.
const suitcase = {holdL: {item: <Suitcase />, hangs: true}};

/** Opening: May 1882, Rizal walks the Manila dock with his suitcase, looks back once, and boards the steamer. */
export const SteamerScene: React.FC = () => {
  const A = useAssets(['props/steamer.glb']);
  const t = useSeconds();
  const k = useDolly();
  // Walk 3 m along the dock, slowing to a stop at the gangplank. The legs follow the distance, so the feet never slide.
  const x = interpolate(t, [0, 5], [-2, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const board = ramp(t, 6.2, 8.1) * 0.45;
  // He turns to the gangplank in 0.3 s: the drawing narrows, swaps from side to back at its thinnest, and widens again.
  const spin = clamp01((t - 5.85) / 0.3);
  const climbing = spin >= 0.5;
  const turn = Math.max(0.12, Math.abs(Math.cos(Math.PI * spin)));
  const at: V3 = climbing ? [1, 0.02 + 1.28 * board, 1.7 - 2.45 * board] : [x, 0, 1.6];
  const step = Math.sin(t * 7);
  // The head turns to look back inside a blink (4.95 s), so the swap of drawings is never seen.
  const settle = 7 * Math.sin(Math.PI * clamp01((t - 4.85) / 0.4));
  const pose: Pose = climbing
    ? layer({...suitcase, y: -14 * Math.abs(step), legL: [3 * step, 6 * Math.max(0, step)], legR: [-3 * step, 6 * Math.max(0, -step)], armR: [4, 8]}, breathe(t))
    : layer(walk((x + 2) / STRIDE, 1 - ramp(t, 4.3, 5)), {...suitcase, y: settle}, breathe(t),
      t > 5.02 ? {look: 'front', head: -4 * ramp(t, 5.02, 5.4)} : {}, {blink: blinks(t, 2.2, 4.95, 5.6)});
  const cam = mix3([-2.6, 1.3, 6.4], [1.7, 1.6, 5.6], k);

  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [at[0], at[1] + 1.2, at[2]]), aperture: 0.0011, bloom: 0.12, threshold: 1.3}} env={0.3} exposure={0.95}>
        <Sky color="#e8cfa8" fog={['#e5cfaa', 25, 110]} />
        <directionalLight position={[6, 4, -8]} color="#bcd4ff" intensity={1.2} />
        <hemisphereLight args={['#d4e3ee', '#8c7355', 0.9]} />
        <Sun pos={[-6, 9, 11]} color="#ffd6a6" intensity={2.6} size={10} />
        <Set g={A['props/steamer.glb']} ink={2} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.85, -20]} receiveShadow>
          <planeGeometry args={[300, 120]} />
          <meshStandardMaterial color="#6f97ab" roughness={0.25} metalness={0.1} />
        </mesh>
        <Puppet cam={cam} at={at} who={YoungRizal} view={climbing ? 'back' : 'side'} flip={!climbing} pose={pose} turn={turn} />
        <Cam pos={cam} look={[at[0] * 0.6 + 0.4, 1.6, 0]} fov={42} />
      </Stage>
      <Overlay>
        <YearTag text="1882" />
        <Label x={300} y={150} text="Manila" size={50} delay={10} />
      </Overlay>
    </AbsoluteFill>
  );
};

// The indoor sets were built for life-size people; the drawn figures have short legs (a seated hip sits 0.26 m up).
const ROOM = 0.55;
const BERLIN = 0.6;
const DAPITAN = 0.75;

/** Act I: 1872, Paciano sits ten-year-old Pepe down and tells him what happened. */
export const BrothersScene: React.FC = () => {
  const A = useAssets(['props/room.glb']);
  const t = useSeconds();
  const k = useDolly();
  const speak = ramp(t, 0.6, 1.4) * (1 - ramp(t, 5.4, 6.2));
  const cam = mix3([-0.7, 1.0, 4.3], [0.4, 0.95, 3.8], k);
  // Paciano on the chair, facing Pepe; Pepe on the edge of the bench, looking up, then down as he listens.
  const paciano: V3 = [-0.5, 0, 0.44];
  const pepe: V3 = [0.25, 0.264 - 0.27 * Pepe.scale, -0.18];
  const down = ramp(t, 3.2, 4.2);

  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [-0.1, 1.0, 0.1]), aperture: 0.0016, maxblur: 0.005, bloom: 0.15, threshold: 1.3}} env={0.22} exposure={1.0}>
        <Sky color="#2a2019" />
        <hemisphereLight args={['#e5cfa6', '#3a2a1d', 0.9]} />
        <Sun pos={[-2.2, 3.4, 3.6]} color="#f6d6a2" intensity={1.8} size={4} />
        <directionalLight position={[0.3, 2.6, -3.2]} color="#fff1d0" intensity={1.4} />
        <pointLight position={[0, 1.0, -1.6]} color="#ffc070" intensity={0.8} distance={3} decay={1.5} />
        <group scale={ROOM}><Set g={A['props/room.glb']} ink={2.5} /></group>
        <Puppet cam={cam} at={paciano} who={Paciano} view="side" flip pose={layer(SIT, talk(t, speak), breathe(t), {blink: blinks(t, 2.1, 4.7)})} />
        <Puppet cam={cam} at={pepe} who={Pepe} view="side"
          pose={layer(SIT, {head: 5 - 15 * down + 1.5 * Math.sin(t * 2.1), armL: [24 * down, 12 + 18 * down], armR: [4, 8]}, breathe(t, 0.4), {blink: blinks(t, 1.3, 2.9) || t > 5.6})} />
        <Cam pos={cam} look={[cam[0] * 0.25 - 0.1, 0.72, 0]} fov={32} />
      </Stage>
      <Overlay>
        <YearTag text="1872" />
        <Label x={300} y={150} text="Calamba" size={46} delay={8} />
      </Overlay>
    </AbsoluteFill>
  );
};

/** Act III: winter 1886, Berlin, writing the Noli by candlelight. He stops once, then writes on. */
export const BerlinScene: React.FC = () => {
  const A = useAssets(['props/berlin.glb']);
  const t = useSeconds();
  const k = useDolly();
  const flicker = 1 + 0.07 * Math.sin(t * 13.1) + 0.05 * Math.sin(t * 29.3 + 1.2) + 0.03 * Math.sin(t * 47.9);
  const rest = ramp(t, 5.8, 6.4) * (1 - ramp(t, 7.4, 8.0));
  const w = write(t);
  // He stops writing for a moment: the hand comes down, the head drops, the shoulders sink with a long breath.
  const pose: Pose = layer(SIT, {
    ...w, holdL: {item: <Pen />},
    armL: [w.armL![0] * (1 - rest) + 10 * rest, w.armL![1] * (1 - rest) + 40 * rest],
    head: (w.head ?? 0) - 6 * rest, y: 5 * rest,
  }, breathe(t, 0.2), {blink: blinks(t, 2.3, 6.1, 6.3, 9.2)});
  const cam = mix3([-2.9, 1.05, 0.25], [-2.5, 0.95, -0.05], k);
  const rizal: V3 = [-0.13, 0.02, -0.07];
  // Just above the flame, so the hand moving beside it does not blow out.
  const candle: V3 = [-0.27, 0.9, -0.57];

  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [rizal[0], 0.95, rizal[2]]), aperture: 0.0024, maxblur: 0.007, bloom: 0.3, threshold: 1.0}} env={0.06} exposure={1.15}>
        <Sky color="#07080c" />
        <ambientLight color="#2b3350" intensity={0.3} />
        <directionalLight position={[0.5, 1.6, -2.1]} color="#5d74a8" intensity={0.4} />
        {/* Candlelight bouncing off the page and the desk: lights his face without a second shadow. */}
        <pointLight position={[-0.9, 0.7, -0.4]} color="#ffb468" intensity={0.9 * flicker} distance={3} decay={1.2} />
        <pointLight position={candle} color="#ffa94d" intensity={1.7 * flicker} distance={4} decay={1.4} castShadow
          shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />
        <group scale={BERLIN}><Set g={A['props/berlin.glb']} ink={2} hide={['wall_left', 'coat_hook', 'coat_hanging']} /></group>
        {/* The far wall, for the candle to throw his shadow on. */}
        <mesh position={[1.15, 1.2, -0.3]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[3.2, 2.4]} />
          <meshStandardMaterial color="#474b58" roughness={0.95} />
        </mesh>
        <Puppet cam={cam} at={rizal} who={Rizal} view="side" pose={pose} />
        <Cam pos={cam} look={[0.05, 0.62, -0.3]} fov={30} />
      </Stage>
      <Overlay>
        <YearTag text="1886" />
        <Label x={300} y={150} text="Berlin" size={46} delay={8} color="#f3e6c8" />
      </Overlay>
    </AbsoluteFill>
  );
};

/** Act IV: Dapitan, Rizal teaching local boys at an outdoor board. One raises a hand. */
export const DapitanScene: React.FC = () => {
  const A = useAssets(['props/dapitan.glb']);
  const t = useSeconds();
  const k = useDolly();
  // The hand shoots up with a small overshoot, then comes down slowly. Rizal lowers the pointer once to talk to them.
  const hand = pop((t - 4.8) / 0.55) * (1 - ramp(t, 8.2, 9.0));
  const pointing = 1 - ramp(t, 3.3, 3.8) * (1 - ramp(t, 4.6, 5.1));
  const cam = mix3([0.3, 1.75, 5.2], [1.0, 1.6, 4.4], k);
  const rizal: V3 = [0.5, 0, -1.15];
  // The boys stand to both sides, so the view down the middle to Rizal and the board stays open.
  const boys: [V3, number][] = [[[-0.3, 0, 0.62], 0], [[0.15, 0, 0.66], 1], [[1.95, 0, 0.6], 2], [[2.4, 0, 0.64], 1], [[-0.55, 0, 1.38], 2], [[2.6, 0, 1.42], 0]];

  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [rizal[0], 1.2, rizal[2]]), aperture: 0.0016, bloom: 0.08, threshold: 1.3}} env={0.2} exposure={0.85}>
        <Sky color="#bfdcef" fog={['#cfe4f0', 25, 110]} />
        <directionalLight position={[-4, 3, -7]} color="#d8ecff" intensity={1.0} />
        <hemisphereLight args={['#b9dcf3', '#8e7d55', 0.8]} />
        <Sun pos={[5, 9, 7]} color="#fff1d8" intensity={2.6} size={7} />
        <group scale={DAPITAN}><Set g={A['props/dapitan.glb']} ink={2} /></group>
        <Puppet cam={cam} at={rizal} who={Rizal} view="front"
          pose={layer(idle(t), point(t, pointing), breathe(t), {head: -3 * (1 - pointing), holdL: {item: <Pointer />}, blink: blinks(t, 1.6, 4.4, 7.9)})} />
        {boys.map(([at, kind], i) => (
          <Puppet key={i} cam={cam} at={at} who={STUDENTS[kind]} view="back" sharpness={1.2}
            pose={layer(idle(t, i * 0.37), breathe(t, i * 0.23), i === 1 ? {armR: [100 * hand, 62 * hand]} : {})} />
        ))}
        <Cam pos={cam} look={[0.8, 0.95, -0.9]} fov={36} />
      </Stage>
      <Overlay>
        <Label x={300} y={150} text="Talisay, Dapitan" size={46} delay={8} />
      </Overlay>
    </AbsoluteFill>
  );
};
