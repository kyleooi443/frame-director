import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import timing from './data/timing.json';
import {Missing, SHOTS} from './shots';
import {Grade} from './ui';

export const TOTAL = timing.reduce((n, s) => n + s.frames, 0);

/**
 * The whole film: every shot in story order and its narration. Timing comes from scripts/narration.py.
 * No burned-in captions: scripts/captions.py writes .srt and .vtt files for the editing software.
 */
export const Video: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    {timing.map((s) => {
      const Shot = SHOTS[s.id];
      return (
        <Sequence key={s.id} name={s.id} from={s.start} durationInFrames={s.frames} premountFor={30}>
          {Shot ? <Shot /> : <Missing id={s.id} />}
          {s.audio && <Audio src={staticFile(s.audio)} />}
        </Sequence>
      );
    })}
    <Grade total={TOTAL} />
  </AbsoluteFill>
);

/** One shot on its own, for test stills: --props='{"id":"A1-3"}'. */
export const ShotPreview: React.FC<{id: string}> = ({id}) => {
  const Shot = SHOTS[id];
  return <AbsoluteFill>{Shot ? <Shot /> : <Missing id={id} />}</AbsoluteFill>;
};
