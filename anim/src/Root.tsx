import {Composition} from 'remotion';
import {CastSheet} from './CastSheet';
import {DrawnSheet} from './DrawnSheet';
import {Board, BoardPage, Clips, Film, FILM_FRAMES, FilmSheet, Moves, Soundtrack} from './film/Film';
import {PoseSheet} from './PoseSheet';
import {Paper, Wood} from './Textures';

// Every composition is laid out at 1920x1080 and 30 fps. The config renders it at twice that size, 4K.
// FilmSheet and Board are stills, but they are as long as the film: a shot cannot be longer than its composition.
export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Clips" component={Clips} durationInFrames={FILM_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Soundtrack" component={Soundtrack} durationInFrames={FILM_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="FilmSheet" component={FilmSheet} durationInFrames={FILM_FRAMES} fps={30} width={1920} height={1080} defaultProps={{act: 'Opening', at: 0.8}} />
    <Composition id="Board" component={Board} durationInFrames={FILM_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="BoardPage" component={BoardPage} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{act: 'Opening'}} />
    <Composition id="Moves" component={Moves} durationInFrames={FILM_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="DrawnSheet" component={DrawnSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{name: 'rizal'}} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Wood" component={Wood} durationInFrames={1} fps={30} width={2160} height={1220} />
    <Composition id="Paper" component={Paper} durationInFrames={1} fps={30} width={2160} height={1220} />
    <Composition id="PoseSheet" component={PoseSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
