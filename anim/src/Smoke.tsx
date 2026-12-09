import {ThreeCanvas} from '@remotion/three';
import {useEffect, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Group} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

// Smoke test: load the jointed base body from Blender and turn one joint from the frame number only.
// The .glb is copied to public/media/smoke/ (ignored by git, like all of media/).
export const Smoke: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const [figure, setFigure] = useState<Group | null>(null);
  const [handle] = useState(() => delayRender('Loading figure.glb'));

  useEffect(() => {
    new GLTFLoader().load(
      staticFile('media/smoke/figure.glb'),
      (gltf) => {
        setFigure(gltf.scene);
        continueRender(handle);
      },
      undefined,
      (err) => cancelRender(err),
    );
  }, [handle]);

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
