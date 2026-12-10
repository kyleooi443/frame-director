import {Composition} from 'remotion';
import {DepthTest} from './DepthTest';
import {DrawnSheet} from './DrawnSheet';
import {Film, FILM_FRAMES, FilmSheet} from './film/Film';
import {PoseSheet} from './PoseSheet';

// Every composition is laid out at 1920x1080 and 30 fps. The config renders it at twice that size, 4K.
export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="FilmSheet" component={FilmSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{act: 'Opening', at: 0.8}} />
    <Composition id="DepthTest" component={DepthTest} durationInFrames={120} fps={30} width={1920} height={1080} />
    <Composition id="DrawnSheet" component={DrawnSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{name: 'rizal'}} />
    <Composition id="PoseSheet" component={PoseSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
