import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {BackSide} from 'three';
import {Line, Part} from './characters/ink';
import {Paciano} from './characters/Paciano';
import {Pepe} from './characters/Pepe';
import {Cutout, Drawing} from './look/Drawing';
import {PaperGrain} from './look/PaperGrain';

// Test of the "2D drawings in a 3D scene" look: a moving camera, two drawn characters, a solid table and drawn walls.
// The room is a stand-in, not the set of the Act I scene.

const Box: React.FC<{at: [number, number, number]; size: [number, number, number]; color: string}> = ({at, size, color}) => (
  <group position={at}>
    <mesh><boxGeometry args={size} /><meshLambertMaterial color={color} /></mesh>
    <mesh><boxGeometry args={[size[0] + 0.022, size[1] + 0.022, size[2] + 0.022]} /><meshBasicMaterial color="#17100e" side={BackSide} /></mesh>
  </group>
);

const Wall: React.FC = () => (
  <Drawing box={[-1500, -1100, 3000, 1100]} unit={0.0026} sharpness={1} position={[0, 0, -1.5]}>
    <rect x={-1500} y={-1100} width={3000} height={1100} fill="#8d6246" />
    {Array.from({length: 25}, (_, i) => <Line key={i} d={`M${-1500 + i * 125} -1100 V0`} w={i % 2 ? 4 : 6} color="#5a3826" />)}
    <rect x={-1500} y={-1100} width={3000} height={1100} fill="url(#shade)" opacity={0.55} />
    {/* Sliding capiz-shell window. */}
    <Part id="frame" d="M-330 -930 H330 V-400 H-330 Z" fill="#5b3a27" light="#9a6b48" ink={12} />
    {Array.from({length: 24}, (_, i) => {
      const x = -300 + (i % 6) * 101;
      const y = -900 + Math.floor(i / 6) * 119;
      return <Part key={i} id={`pane_${i}`} d={`M${x} ${y} h92 v110 h-92 Z`} fill="#f6dfa6" light="#fff6d8" ink={6} shade={0.18} />;
    })}
    <rect x={-1500} y={-40} width={3000} height={40} fill="#4a2e20" stroke="#17100e" strokeWidth={8} />
  </Drawing>
);

const Floor: React.FC = () => (
  <Drawing box={[-1500, 0, 3000, 1600]} unit={0.0026} sharpness={1} position={[0, 0, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
    <rect x={-1500} width={3000} height={1600} fill="#7a4f34" />
    {Array.from({length: 17}, (_, i) => <Line key={i} d={`M-1500 ${i * 100} H1500`} w={5} color="#4d2f1f" />)}
    {Array.from({length: 30}, (_, i) => <Line key={i} d={`M${-1450 + ((i * 587) % 2900)} ${(i % 16) * 100} v100`} w={5} color="#4d2f1f" />)}
  </Drawing>
);

const Camera: React.FC<{x: number; z: number}> = ({x, z}) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(x, 1.05, z);
  camera.lookAt(x * 0.25, 0.82, 0);
  camera.updateMatrixWorld();
  return null;
};

export const DepthTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps, durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames - 1], [0, 1], {easing: Easing.inOut(Easing.sin)});
  const swing = (period: number, amount: number, phase = 0) => amount * Math.sin(((frame / fps) / period + phase) * 2 * Math.PI);
  // Paciano lifts a hand while he talks. Pepe looks up at him.
  const lift = interpolate(frame, [20, 45, 95, 115], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.ease)});
  const blink = (at: number) => frame >= at && frame < at + 4;

  return (
    <AbsoluteFill style={{backgroundColor: '#2a1a14'}}>
      <ThreeCanvas width={width} height={height} flat camera={{fov: 32, position: [0, 1, 4]}}>
        <Camera x={-0.75 + 1.5 * t} z={4.1 - 0.5 * t} />
        <ambientLight intensity={1.9} />
        <directionalLight position={[3, 4, 3]} intensity={1.8} color="#fff0d0" />
        <Wall />
        <Floor />
        <Box at={[0.02, 0.62, -0.75]} size={[1.5, 0.06, 0.5]} color="#8a5a38" />
        {[-0.66, 0.7].map((x) => <Box key={x} at={[x, 0.295, -0.75]} size={[0.07, 0.59, 0.4]} color="#6e452b" />)}
        <Box at={[-0.35, 0.68, -0.75]} size={[0.26, 0.05, 0.19]} color="#8e3b30" />
        <Box at={[-0.33, 0.725, -0.75]} size={[0.22, 0.04, 0.17]} color="#3f5a56" />
        <Cutout who={Paciano} view="side" flip position={[-0.52, 0, 0]} pose={{head: swing(2.6, 1.5) + 3 * lift, armL: [8 + 48 * lift + swing(0.9, 5 * lift), 14 + 46 * lift], armR: [6, 10], blink: blink(60)}} />
        <Cutout who={Pepe} view="side" position={[0.55, 0, 0.1]} pose={{head: 5 + swing(3.1, 2, 0.3), armL: [swing(3.1, 3), 12], armR: [4, 8], blink: blink(38) || blink(84)}} />
        {/* A dark chair back close to the camera, to show the depth. */}
        <Box at={[-1.15, 0.45, 1.5]} size={[0.5, 0.07, 0.05]} color="#3a2418" />
        {[-1.33, -0.97].map((x) => <Box key={x} at={[x, 0.2, 1.4]} size={[0.05, 0.4, 0.05]} color="#3a2418" />)}
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 55% 40%, rgba(255,214,140,0.16) 0%, rgba(40,16,24,0) 45%, rgba(30,10,22,0.5) 100%)'}} />
      <PaperGrain />
    </AbsoluteFill>
  );
};
