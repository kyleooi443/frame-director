import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

// Smoke test: three.js renders frame by frame, and motion comes from the frame number only.
export const Smoke: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#20232a'}}>
      <ThreeCanvas width={width} height={height}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={1.2} />
        <mesh rotation={[0.4, (frame / fps) * Math.PI, 0]}>
          <boxGeometry args={[2, 2, 2]} />
          <meshStandardMaterial color="#c0392b" />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
