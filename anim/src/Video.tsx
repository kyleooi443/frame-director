import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import timing from './data/timing.json';
import {Missing, SHOTS} from './shots';
import {Captions} from './ui';

export const TOTAL = timing.reduce((n, s) => n + s.frames, 0);

/** The whole film: every shot in story order, its narration and its captions. Timing comes from scripts/narration.py. */
export const Video: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    {timing.map((s) => {
      const Shot = SHOTS[s.id];
      return (
        <Sequence key={s.id} name={s.id} from={s.start} durationInFrames={s.frames} premountFor={30}>
          {Shot ? <Shot /> : <Missing id={s.id} />}
          {s.audio && <Audio src={staticFile(s.audio)} />}
          <Captions segs={s.segs} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

/** One shot on its own, for test stills: --props='{"id":"A1-3"}'. */
export const ShotPreview: React.FC<{id: string}> = ({id}) => {
  const s = timing.find((t) => t.id === id)!;
  const Shot = SHOTS[id];
  return (
    <AbsoluteFill>
      {Shot ? <Shot /> : <Missing id={id} />}
      <Captions segs={s.segs} />
    </AbsoluteFill>
  );
};
