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
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {INK} from '../characters/ink';
import {boxUV} from './kit';

// Every .glb the film uses. All are loaded once per render tab, before the first frame.
const FILES = ['props/steamer.glb', 'props/room.glb', 'props/berlin.glb', 'props/dapitan.glb'];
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

/** Swap glTF materials for lit ones: matte surfaces; glowing ones (candle, windows) stay unlit. */
const shade = (root: THREE.Object3D) => {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const src = m.material as THREE.MeshStandardMaterial;
    const glow = src.emissive && src.emissive.getHex() !== 0;
    m.material = glow ? new THREE.MeshBasicMaterial({color: src.emissive}) : new THREE.MeshStandardMaterial({color: src.color, roughness: 0.82});
    m.castShadow = !glow;
    m.receiveShadow = true;
  });
};

/**
 * Ink outline, `px` wide on the 1920x1080 layout: back faces pushed out along smoothed normals in screen
 * space, so solid props get the same dark line as the drawn characters.
 */
export const inkLine = (px: number) => new THREE.ShaderMaterial({
  uniforms: {...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), px: {value: px}, res: {value: new THREE.Vector2(1920, 1080)}, ink: {value: new THREE.Color(INK)}},
  vertexShader: `uniform float px; uniform vec2 res;
#include <fog_pars_vertex>
void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vec4 clip = projectionMatrix * mvPosition;
  vec2 dir = (projectionMatrix * vec4(normalMatrix * normal, 0.0)).xy;
  clip.xy += normalize(dir + 1e-6) * px * 2.0 / res * clip.w;
  gl_Position = clip;
#include <fog_vertex>
}`,
  fragmentShader: `uniform vec3 ink;
#include <fog_pars_fragment>
void main() {
  gl_FragColor = vec4(ink, 1.0);
#include <fog_fragment>
}`,
  side: THREE.BackSide,
  fog: true,
});

/** A copy of the mesh with welded vertices and smooth normals, so the outline has no gaps at hard corners. */
const hull = (m: THREE.Mesh, line: THREE.Material) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', m.geometry.getAttribute('position'));
  g.setIndex(m.geometry.index);
  const welded = mergeVertices(g);
  welded.computeVertexNormals();
  return new THREE.Mesh(welded, line);
};

/** Painted materials for a set's parts, by name prefix: [prefix, material, texture repeat in metres]. Keep it stable (useMemo). */
export type Skin = [string, THREE.Material, number][];

/** A Blender set with ink outlines. `hide` takes out parts by name, such as a wall the camera must see through. */
export const Set: React.FC<{g: GLTF; ink?: number; hide?: string[]; skin?: Skin}> = ({g, ink = 2.5, hide = [], skin}) => {
  const root = useMemo(() => {
    const r = g.scene.clone(true);
    shade(r);
    const line = inkLine(ink);
    const solid: THREE.Mesh[] = [];
    r.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !(m.material as THREE.Material & {isMeshBasicMaterial?: boolean}).isMeshBasicMaterial) solid.push(m);
    });
    for (const m of solid) {
      const rule = skin?.find(([prefix]) => m.name.startsWith(prefix));
      if (rule) {
        m.geometry = boxUV(m.geometry.clone(), rule[2]);
        m.material = rule[1];
      }
      m.add(hull(m, line));
    }
    for (const name of hide) r.getObjectByName(name)!.visible = false;
    return r;
  }, [g, ink, hide.join(), skin]); // eslint-disable-line react-hooks/exhaustive-deps
  return <primitive object={root} />;
};

export const Cam: React.FC<{pos: THREE.Vector3Tuple; look: THREE.Vector3Tuple; fov?: number}> = ({pos, look, fov = 40}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const t = useSeconds();
  // A hand-held operator on top of every planned move: slow drift sized to the subject distance, a hint of roll,
  // and a lens that breathes. Sums of incommensurate sines, so it never visibly loops and stays frame-exact.
  const d = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
  const w = (a: number, b: number, c: number) => Math.sin(t * a + c) * 0.6 + Math.sin(t * b + c * 1.7) * 0.4;
  const k = 0.006 * d;
  camera.position.set(pos[0] + k * w(0.53, 1.31, 0.4), pos[1] + k * 0.7 * w(0.71, 1.67, 2.1), pos[2] + k * 0.5 * w(0.37, 0.97, 4.3));
  camera.fov = fov * (1 + 0.006 * w(0.29, 0.61, 1.3));
  camera.near = 0.05;
  camera.far = 400;
  camera.updateProjectionMatrix();
  camera.lookAt(look[0] + k * 0.5 * w(0.47, 1.13, 5.2), look[1] + k * 0.4 * w(0.61, 1.41, 3.3), look[2]);
  camera.rotateZ(0.0035 * w(0.33, 0.83, 0.9));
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
 * highlights, then neutral tone mapping in the OutputPass (it keeps the drawings' whites and hues). Rendering goes through the composer:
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
    // Drawn cutouts write depth through their own alpha-tested material (Drawing's userData.depth), so the
    // blur follows the drawn outline, not the plane's rectangle.
    const depthPass = bokeh.render.bind(bokeh);
    bokeh.render = (...args: Parameters<BokehPass['render']>) => {
      const swap: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
      scene.traverse((o) => {
        if (o.userData.depth) swap.push([o as THREE.Mesh, (o as THREE.Mesh).material]);
      });
      for (const [m] of swap) m.material = m.userData.depth;
      depthPass(...args);
      for (const [m, mat] of swap) m.material = mat;
    };
    composer.addPass(bokeh);
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), bloom, 0.5, threshold));
    composer.addPass(new OutputPass());
    // Vibrance in display space: saturation grows most where colour is weakest, so grass and sea come alive
    // while whites, greys and skin-white faces stay put.
    composer.addPass(new ShaderPass({
      uniforms: {tDiffuse: {value: null}, amount: {value: 0.35}},
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D tDiffuse; uniform float amount; varying vec2 vUv;
void main() {
  vec4 c = texture2D(tDiffuse, vUv);
  float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
  c.rgb = mix(vec3(l), c.rgb, 1.0 + amount * (1.0 - sat) * smoothstep(0.02, 0.12, sat));
  gl_FragColor = c;
}`,
    }));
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
      gl={{antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: exposure}}>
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
