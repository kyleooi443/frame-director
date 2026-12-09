import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {Label, Vignette, YearTag, ease} from '../ui';
import {Cam, Character, Set, Sky, Stage, Sun, dist, useAssets, useSeconds} from './Stage3D';

const RIZAL = 'characters/rizal/rizal.glb';
const PEPE = 'characters/pepe/pepe.glb';
const PACIANO = 'characters/paciano/paciano.glb';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const mix3 = (a: THREE.Vector3Tuple, b: THREE.Vector3Tuple, t: number): THREE.Vector3Tuple => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// A small leather valise in Rizal's left hand (bone node names lose their dots in three.js: hand.L -> handL).
const valise = (root: THREE.Object3D) => {
  const hand = root.getObjectByName('handL');
  if (!hand) return;
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.42), new THREE.MeshStandardMaterial({color: '#6b4226', roughness: 0.6}));
  bag.position.set(0, 0.2, 0);
  bag.castShadow = true;
  hand.add(bag);
};

const Overlay: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <Vignette strength={0.35} />
    {children}
  </AbsoluteFill>
);

/** Opening: May 1882, Rizal walks the Manila dock and boards the steamer. */
export const SteamerScene: React.FC = () => {
  const A = useAssets(['props/steamer.glb', RIZAL]);
  const t = useSeconds();
  const a = ease(clamp01(t / 5.6));
  const b = ease(clamp01((t - 5.6) / 2.5));
  const pos: THREE.Vector3Tuple = t < 5.6 ? mix3([-5.2, 0, 1.6], [1.0, 0, 1.6], a) : mix3([1.0, 0.02, 1.65], [1.0, 1.3, -0.75], b);
  const rot = lerp(Math.PI / 2, Math.PI, ease(clamp01((t - 5.2) / 0.7)));
  const cam = mix3([-5.5, 1.6, 10.5], [0.8, 2.0, 9.2], ease(clamp01(t / 8)));

  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [pos[0], pos[1] + 1.4, pos[2]]), aperture: 0.0009, bloom: 0.12, threshold: 1.1}} env={0.3} exposure={0.82}>
        <Sky color="#e8cfa8" fog={['#e5cfaa', 25, 110]} />
        <directionalLight position={[6, 4, -8]} color="#bcd4ff" intensity={1.4} />
        <hemisphereLight args={['#d4e3ee', '#8c7355', 0.9]} />
        <Sun pos={[-10, 9, 9]} color="#ffd6a6" intensity={2.6} size={10} />
        <Set g={A['props/steamer.glb']} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.85, -20]} receiveShadow>
          <planeGeometry args={[300, 120]} />
          <meshStandardMaterial color="#6f97ab" roughness={0.25} metalness={0.1} />
        </mesh>
        <Character g={A[RIZAL]} pose={[{clip: 'walk', time: t * 1.05}]} position={pos} rotY={rot} prop={valise} />
        <Cam pos={cam} look={[pos[0] * 0.6 + 0.4, 2.3, -0.5]} fov={45} />
      </Stage>
      <Overlay>
        <YearTag text="1882" />
        <Label x={300} y={150} text="Manila" size={50} delay={10} />
      </Overlay>
    </AbsoluteFill>
  );
};

/** Act I: 1872, Paciano sits ten-year-old Pepe down and tells him what happened. */
export const BrothersScene: React.FC = () => {
  const A = useAssets(['props/room.glb', PEPE, PACIANO]);
  const t = useSeconds();
  const k = ease(clamp01(t / 7));
  const cam = mix3([2.7, 1.45, 3.3], [2.2, 1.3, 2.6], k);

  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [0.4, 0.95, -0.4]), aperture: 0.0022, maxblur: 0.005}} env={0.22} exposure={1.1}>
        <Sky color="#2a2019" />
        <directionalLight position={[-2.5, 2.2, -3.5]} color="#9fb6e8" intensity={1.1} />
        <hemisphereLight args={['#e5cfa6', '#3a2a1d', 0.9]} />
        <Sun pos={[-2.5, 3.2, 3.5]} color="#f6d6a2" intensity={1.5} size={5} />
        <directionalLight position={[0.3, 2.6, -3.2]} color="#fff1d0" intensity={1.6} />
        <pointLight position={[2.4, 1.15, -1.8]} color="#ffc070" intensity={1.2} distance={4} decay={1.5} />
        <Set g={A['props/room.glb']} />
        <Character g={A[PEPE]} pose={[{clip: 'sit_listen', time: t}]} position={[0.75, 0.03, -0.62]} rotY={-0.25} />
        <Character g={A[PACIANO]} pose={[{clip: 'sit_talk', time: t}]} position={[-0.88, 0.03, 0.45]} rotY={1.85} />
        <Cam pos={cam} look={[-0.05, 0.85, -0.15]} fov={38} />
      </Stage>
      <Overlay>
        <YearTag text="1872" />
        <Label x={300} y={150} text="Calamba" size={46} delay={8} />
      </Overlay>
    </AbsoluteFill>
  );
};

/** Act III: winter 1886, Berlin, writing the Noli by candlelight. */
export const BerlinScene: React.FC = () => {
  const A = useAssets(['props/berlin.glb', RIZAL]);
  const t = useSeconds();
  const flicker = 1 + 0.07 * Math.sin(t * 13.1) + 0.05 * Math.sin(t * 29.3 + 1.2) + 0.03 * Math.sin(t * 47.9);
  const k = ease(clamp01(t / 10));
  const cam = mix3([-1.75, 1.45, -1.35], [-1.45, 1.35, -1.15], k);

  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [0.05, 1.3, -0.2]), aperture: 0.0025, maxblur: 0.006, bloom: 0.45}} env={0.08} exposure={1.15}>
        <Sky color="#07080c" />
        <ambientLight color="#2b3350" intensity={0.35} />
        <directionalLight position={[0.9, 2.6, -3.5]} color="#5d74a8" intensity={0.45} />
        <pointLight position={[-0.45, 1.1, -0.95]} color="#ffa94d" intensity={3.2 * flicker} distance={5} decay={1.4} castShadow
          shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />
        <Set g={A['props/berlin.glb']} />
        <Character g={A[RIZAL]} pose={[{clip: 'write', time: t}]} position={[0.05, 0.02, -0.16]} rotY={Math.PI} />
        <Cam pos={cam} look={[0.05, 1.0, -0.55]} fov={40} />
      </Stage>
      <Overlay>
        <YearTag text="1886" />
        <Label x={300} y={150} text="Berlin" size={46} delay={8} color="#f3e6c8" />
      </Overlay>
    </AbsoluteFill>
  );
};

/** Act IV: Dapitan, teaching local boys (still silhouettes). */
export const DapitanScene: React.FC = () => {
  const A = useAssets(['props/dapitan.glb', RIZAL, PEPE]);
  const t = useSeconds();
  const k = ease(clamp01(t / 9.5));
  const boys: [number, number, number][] = [[0.3, 0.6, 3.14], [1.2, 0.6, 3.0], [2.1, 0.6, 2.9], [0.3, 1.6, 3.2], [1.2, 1.6, 3.1], [2.1, 1.6, 2.95]];
  const cam = mix3([-0.5, 1.65, 4.3], [0.0, 1.5, 3.5], k);

  return (
    <AbsoluteFill>
      <Stage lens={{focus: dist(cam, [0.25, 1.4, -1.45]), aperture: 0.0016, bloom: 0.08, threshold: 1.2}} env={0.2} exposure={0.72}>
        <Sky color="#bfdcef" fog={['#cfe4f0', 30, 140]} />
        <directionalLight position={[-4, 3, -7]} color="#d8ecff" intensity={1.2} />
        <hemisphereLight args={['#b9dcf3', '#8e7d55', 0.8]} />
        <Sun pos={[7, 11, 6]} color="#fff1d8" intensity={2.6} size={9} />
        <Set g={A['props/dapitan.glb']} />
        <Character g={A[RIZAL]} pose={[{clip: 'teach', time: t}]} position={[0.25, 0, -1.45]} rotY={0.15} />
        {boys.map(([x, z, r], i) => (
          <Character key={i} g={A[PEPE]} pose={[{clip: 'sit_listen', time: 0.4 + i * 0.37}]} position={[x, 0.0, z]} rotY={r} tint="#3a332e" />
        ))}
        <Cam pos={cam} look={[0.8, 1.15, -1.1]} fov={38} />
      </Stage>
      <Overlay>
        <Label x={300} y={150} text="Talisay, Dapitan" size={46} delay={8} />
      </Overlay>
    </AbsoluteFill>
  );
};
