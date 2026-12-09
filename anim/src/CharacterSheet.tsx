import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {applyLook} from './look/ink';
import {PaperGrain} from './look/PaperGrain';
import {useGlb} from './useGlb';

// Model sheet of one character in the project look: front, side (the character's left), back.
export const CharacterSheet: React.FC<{name: string}> = ({name}) => {
  const {width, height} = useVideoConfig();
  const figure = useGlb(`characters/${name}/${name}_blockout.glb`);
  const views = useMemo(() => {
    if (!figure) return [];
    applyLook(figure);
    return [0, -Math.PI / 2, Math.PI].map((turn) => {
      const v = figure.clone(true);
      v.rotation.y = turn;
      // Arms slightly away from the body.
      v.getObjectByName('upper_arm_L')!.rotation.z = 0.26;
      v.getObjectByName('upper_arm_R')!.rotation.z = -0.26;
      return v;
    });
  }, [figure]);

  return (
    <AbsoluteFill style={{backgroundColor: '#d9d6cf'}}>
      {/* flat = no tone mapping, so colors stay as picked. Key light upper right, lavender fill from below, warm rim from behind. */}
      <ThreeCanvas width={width} height={height} orthographic flat camera={{position: [0, 0, 10], zoom: 520}}>
        <hemisphereLight args={['#ffffff', '#a29cb8', 2.1]} />
        <directionalLight position={[4, 5, 6]} intensity={1.2} />
        <directionalLight position={[3, 4, -5]} intensity={1.1} color="#fff1dc" />
        {views.map((v, i) => (
          <primitive key={i} object={v} position={[(i - 1) * 1.2, -0.82, 0]} />
        ))}
      </ThreeCanvas>
      <PaperGrain />
    </AbsoluteFill>
  );
};
