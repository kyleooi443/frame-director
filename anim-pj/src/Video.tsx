import React from 'react';
import {AbsoluteFill, Audio, Freeze, Sequence, staticFile} from 'remotion';
import timing from './data/timing.json';
import {Missing, SHOTS} from './shots';
import {Enter, Exit, INTO, LEN, Look, Tone} from './transitions';
import {Grade} from './ui';

export const TOTAL = timing.reduce((n, s) => n + s.frames, 0);

/**
 * The whole film: every shot in story order and its narration. Timing comes from anim-pj/scripts/narration.py.
 * Each shot holds its last frame while the next one arrives over it (see transitions.tsx), so shot timing never moves.
 * No burned-in captions: anim-pj/scripts/captions.py writes .srt and .vtt files for the editing software.
 */
export const Video: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    <Look>
      {timing.map((s, i) => {
        const Shot = SHOTS[s.id];
        const into = INTO[s.id] ?? 'cut';
        const next = timing[i + 1];
        const out = next ? INTO[next.id] ?? 'cut' : 'cut';
        return (
          <Sequence key={s.id} name={s.id} from={s.start} durationInFrames={s.frames + LEN[out]} premountFor={30}>
            <Exit kind={out} end={s.frames} id={s.id}>
              <Enter kind={into} id={s.id}>
                <Freeze frame={s.frames - 1} active={(f) => f >= s.frames}>
                  <Sequence durationInFrames={s.frames}><Tone id={s.id}>{Shot ? <Shot /> : <Missing id={s.id} />}</Tone></Sequence>
                </Freeze>
              </Enter>
            </Exit>
          </Sequence>
        );
      })}
    </Look>
    {timing.map((s) => s.audio && (
      <Sequence key={s.id} from={s.start} durationInFrames={s.frames}><Audio src={staticFile(s.audio)} /></Sequence>
    ))}
    <Grade total={TOTAL} />
  </AbsoluteFill>
);

/** One shot on its own, for test stills: --props='{"id":"A1-3"}'. */
export const ShotPreview: React.FC<{id: string}> = ({id}) => {
  const Shot = SHOTS[id];
  return <Look><Tone id={id}>{Shot ? <Shot /> : <Missing id={id} />}</Tone></Look>;
};
