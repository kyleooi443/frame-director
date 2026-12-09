import {Composition} from 'remotion';
import {CharacterSheet} from './CharacterSheet';
import {DepthTest} from './DepthTest';
import {DrawnSheet} from './DrawnSheet';
import {Smoke} from './Smoke';

// 1920x1080 at 30 fps for every composition (AGENTS.md section 2).
export const Root: React.FC = () => (
  <>
    <Composition id="Smoke" component={Smoke} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition
      id="CharacterSheet"
      component={CharacterSheet}
      durationInFrames={1}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{name: 'rizal'}}
    />
    <Composition id="DepthTest" component={DepthTest} durationInFrames={120} fps={30} width={1920} height={1080} />
    <Composition id="DrawnSheet" component={DrawnSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{name: 'rizal'}} />
  </>
);
