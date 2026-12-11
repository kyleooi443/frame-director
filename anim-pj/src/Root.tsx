import {Composition} from 'remotion';
import './style';
import timing from './data/timing.json';
import {CastSheet, MotionSheet} from './MotionSheet';
import {Smoke} from './Smoke';
import {ShotPreview, TOTAL, Video} from './Video';

// 1920x1080 at 30 fps for every composition (AGENTS.md section 2).
const base = {fps: 30, width: 1920, height: 1080};
export const Root: React.FC = () => (
  <>
    <Composition id="Video" component={Video} durationInFrames={TOTAL} {...base} />
    <Composition id="Shot" component={ShotPreview} durationInFrames={600} {...base} defaultProps={{id: 'O0'}}
      calculateMetadata={({props}) => ({durationInFrames: timing.find((t) => t.id === props.id)?.frames ?? 60})} />
    <Composition id="MotionSheet" component={MotionSheet} durationInFrames={240} {...base} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={1} {...base} />
    <Composition id="Smoke" component={Smoke} durationInFrames={60} {...base} />
  </>
);
