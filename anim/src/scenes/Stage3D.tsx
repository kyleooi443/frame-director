import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import React, {use, useEffect, useMemo} from 'react';
import {cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {GLTF, GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';

// Every .glb the film uses. All are loaded once per render tab, before the first frame.
const FILES = ['props/steamer.glb', 'props/room.glb', 'props/berlin.glb', 'props/dapitan.glb',
  'characters/rizal/rizal.glb', 'characters/pepe/pepe.glb', 'characters/paciano/paciano.glb'];
const loaded: Record<string, GLTF> = {};
const preload = delayRender('preload .glb files');
const ready: Promise<void> = Promise.all(FILES.map((f) => new GLTFLoader().loadAsync(staticFile(f)).then((g) => { loaded[f] = g; })))
  .then(() => {
    // use() reads `status`: without it the first 3D shot of each tab suspended once and captured black frames
    Object.assign(ready, {status: 'fulfilled', value: undefined});
    continueRender(preload);
  })
  .catch((e) => cancelRender(e));

/**
 * The models a scene needs. If a tab reaches a 3D frame before loading ends, the scene suspends:
 * Remotion's Suspense fallback holds the frame (delayRender) until the loaded tree has committed.
 * A hook-level delayRender released the frame before React committed, so some tabs captured
 * black frames at shot starts (lessons.md).
 */
export const useAssets = (files: string[]) => {
  use(ready); // always called: a conditional call changed the hook order on replay (React error 467)
  const missing = files.filter((f) => !loaded[f]);
  if (missing.length) throw new Error(`not in FILES: ${missing.join(', ')}`);
  return Object.fromEntries(files.map((f) => [f, loaded[f]])) as Record<string, GLTF>;
};

/**
 * Swap glTF materials for lit physical ones: matte cloth, skin with a soft sheen, glossy eyes.
 * Glowing materials (candle, windows) stay unlit; `tint` makes a flat silhouette.
 */
const shade = (root: THREE.Object3D, tint?: string) => {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const src = m.material as THREE.MeshStandardMaterial;
    const glow = src.emissive && src.emissive.getHex() !== 0;
    const name = src.name ?? '';
    m.material = tint
      ? new THREE.MeshStandardMaterial({color: tint, roughness: 1})
      : glow
        ? new THREE.MeshBasicMaterial({color: src.emissive})
        : name.startsWith('skin')
          ? new THREE.MeshPhysicalMaterial({color: src.color, roughness: 0.55, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color('#ffcfb0')})
          : o.name.includes('eyewhite') || o.name.includes('iris') || o.name.includes('pupil')
            ? new THREE.MeshPhysicalMaterial({color: src.color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1})
            : new THREE.MeshStandardMaterial({color: src.color, roughness: 0.82});
    m.castShadow = !glow;
    m.receiveShadow = true;
  });
};

export type Pose = {clip: string; time: number; weight?: number}[];

/** One character: its own copy of the model and its own mixer. Pose comes from the frame only. */
export const Character: React.FC<{g: GLTF; pose: Pose; position: THREE.Vector3Tuple; rotY: number; tint?: string; prop?: (root: THREE.Object3D) => void}> = ({g, pose, position, rotY, tint, prop}) => {
  const rig = useMemo(() => {
    const root = clone(g.scene);
    shade(root, tint);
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
    shade(r);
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

/** Soft image-based fill from three's built-in studio room, so shadows never go flat black. */
const Env: React.FC<{intensity: number}> = ({intensity}) => {
  const {gl, scene} = useThree();
  const tex = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return t;
  }, [gl]);
  scene.environment = tex;
  scene.environmentIntensity = intensity;
  return null;
};

/**
 * Lens: depth of field (BokehPass, focus in metres from the camera) and a light bloom on bright
 * highlights, then ACES tone mapping in the OutputPass. Rendering goes through the composer:
 * a useFrame at priority 1 replaces R3F's own render, and Remotion's frame renderer calls it.
 */
export type Lens = {focus: number; aperture?: number; maxblur?: number; bloom?: number; threshold?: number};
const Post: React.FC<Lens> = ({focus, aperture = 0.0012, maxblur = 0.006, bloom = 0.25, threshold = 0.85}) => {
  const {gl, scene, camera} = useThree();
  const {width, height} = useVideoConfig();
  const fx = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(width, height, {type: THREE.HalfFloatType, samples: 4});
    const composer = new EffectComposer(gl, rt);
    composer.setPixelRatio(1);
    composer.setSize(width, height);
    composer.addPass(new RenderPass(scene, camera));
    const bokeh = new BokehPass(scene, camera, {focus, aperture, maxblur});
    composer.addPass(bokeh);
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), bloom, 0.5, threshold));
    composer.addPass(new OutputPass());
    return {composer, bokeh};
  }, [gl, scene, camera, width, height]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => fx.composer.dispose(), [fx]);
  const u = fx.bokeh.uniforms as Record<string, {value: number}>;
  u.focus.value = focus;
  u.aperture.value = aperture;
  u.maxblur.value = maxblur;
  useFrame(() => fx.composer.render(), 1);
  return null;
};

export const Stage: React.FC<{children: React.ReactNode; lens: Lens; env?: number; exposure?: number}> = ({children, lens, env = 0.3, exposure = 1}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows="percentage"
      gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposure}}>
      <Env intensity={env} />
      {children}
      <Post {...lens} />
    </ThreeCanvas>
  );
};

/** Distance from the camera to a point: the focus distance for the lens. */
export const dist = (a: THREE.Vector3Tuple, b: THREE.Vector3Tuple) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Seconds since the start of the current sequence. */
export const useSeconds = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps;
};

export const Sun: React.FC<{pos: THREE.Vector3Tuple; color: string; intensity: number; size?: number}> = ({pos, color, intensity, size = 8}) => (
  <directionalLight position={pos} color={color} intensity={intensity} castShadow
    shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={4}
    shadow-camera-left={-size} shadow-camera-right={size} shadow-camera-top={size} shadow-camera-bottom={-size} shadow-camera-far={60} />
);
