import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useGlb} from './useGlb';

// Smoke test: load the jointed base body from Blender and turn one joint from the frame number only.
export const Smoke: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const figure = useGlb('characters/base/base_blockout.glb');

  // Joints are found by name (docs/characters/prompts.md section 2). Wave the left arm once per second.
  const arm = figure?.getObjectByName('upper_arm_L');
  if (arm) arm.rotation.z = (0.5 - 0.5 * Math.cos((frame / fps) * 2 * Math.PI)) * 2.4;

  return (
    <AbsoluteFill style={{backgroundColor: '#d9d6cf'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 3.2], fov: 40}}>
        <ambientLight intensity={1.2} />
        <directionalLight position={[2, 3, 4]} intensity={1.5} />
        {/* R3F's default camera looks at the origin, so lower the figure to center it. */}
        {figure ? <primitive object={figure} position={[0, -0.77, 0]} /> : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
