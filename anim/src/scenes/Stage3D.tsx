import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import React, {useMemo} from 'react';
import {cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {GLTF, GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';

// Every .glb the film uses. All are loaded once per render tab, before the first frame.
const FILES = ['props/steamer.glb', 'props/room.glb', 'props/berlin.glb', 'props/dapitan.glb',
  'characters/rizal/rizal.glb', 'characters/pepe/pepe.glb', 'characters/paciano/paciano.glb'];
const loaded: Record<string, GLTF> = {};
const preload = delayRender('preload .glb files');
Promise.all(FILES.map((f) => new GLTFLoader().loadAsync(staticFile(f)).then((g) => { loaded[f] = g; })))
  .then(() => continueRender(preload))
  .catch((e) => cancelRender(e));

/**
 * The models a scene needs, already loaded. A hook-level delayRender released the frame before
 * React committed the loaded state, so some tabs captured black frames at shot starts (lessons.md).
 */
export const useAssets = (files: string[]) => {
  const missing = files.filter((f) => !loaded[f]);
  if (missing.length) throw new Error(`not preloaded: ${missing.join(', ')}`);
  return Object.fromEntries(files.map((f) => [f, loaded[f]])) as Record<string, GLTF>;
};

// Three-step toon ramp: flat colour bands like the reference's 2D shading.
const ramp = (() => {
  const t = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

/** Swap glTF materials for toon materials; glowing ones (candle, windows) stay unlit. */
const toonify = (root: THREE.Object3D, tint?: string) => {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const src = m.material as THREE.MeshStandardMaterial;
    const glow = src.emissive && src.emissive.getHex() !== 0;
    m.material = tint
      ? new THREE.MeshBasicMaterial({color: tint})
      : glow
        ? new THREE.MeshBasicMaterial({color: src.emissive})
        : new THREE.MeshToonMaterial({color: src.color, gradientMap: ramp});
    m.castShadow = !glow;
    m.receiveShadow = true;
  });
};

export type Pose = {clip: string; time: number; weight?: number}[];

/** One character: its own copy of the model and its own mixer. Pose comes from the frame only. */
export const Character: React.FC<{g: GLTF; pose: Pose; position: THREE.Vector3Tuple; rotY: number; tint?: string; prop?: (root: THREE.Object3D) => void}> = ({g, pose, position, rotY, tint, prop}) => {
  const rig = useMemo(() => {
    const root = clone(g.scene);
    toonify(root, tint);
    prop?.(root);
    const mixer = new THREE.AnimationMixer(root);
    const actions = Object.fromEntries(g.animations.map((c) => [c.name, mixer.clipAction(c)]));
    return {root, mixer, actions};
  }, [g, tint, prop]);
  Object.values(rig.actions).forEach((a) => a.stop());
  for (const p of pose) {
    const a = rig.actions[p.clip];
    if (!a) throw new Error(`clip ${p.clip} missing`);
    a.play();
    a.setEffectiveWeight(p.weight ?? 1);
  }
  // Every action gets the same time here; poses that need different times use separate characters.
  rig.mixer.setTime(pose[0]?.time ?? 0);
  return <primitive object={rig.root} position={position} rotation={[0, rotY, 0]} />;
};

export const Set: React.FC<{g: GLTF}> = ({g}) => {
  const root = useMemo(() => {
    const r = g.scene.clone(true);
    toonify(r);
    return r;
  }, [g]);
  return <primitive object={root} />;
};

export const Cam: React.FC<{pos: THREE.Vector3Tuple; look: THREE.Vector3Tuple; fov?: number}> = ({pos, look, fov = 40}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...pos);
  camera.fov = fov;
  camera.near = 0.05;
  camera.far = 400;
  camera.updateProjectionMatrix();
  camera.lookAt(...look);
  return null;
};

export const Sky: React.FC<{color: string; fog?: [string, number, number]}> = ({color, fog}) => {
  const scene = useThree((s) => s.scene);
  scene.background = new THREE.Color(color);
  scene.fog = fog ? new THREE.Fog(fog[0], fog[1], fog[2]) : null;
  return null;
};

export const Stage: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}}>
      {children}
    </ThreeCanvas>
  );
};

/** Seconds since the start of the current sequence. */
export const useSeconds = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps;
};

export const Sun: React.FC<{pos: THREE.Vector3Tuple; color: string; intensity: number; size?: number}> = ({pos, color, intensity, size = 8}) => (
  <directionalLight position={pos} color={color} intensity={intensity} castShadow
    shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004}
    shadow-camera-left={-size} shadow-camera-right={size} shadow-camera-top={size} shadow-camera-bottom={-size} shadow-camera-far={60} />
);
