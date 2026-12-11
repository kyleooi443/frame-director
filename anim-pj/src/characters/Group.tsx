import {useCurrentFrame, useVideoConfig} from 'remotion';
import {easeOut, tween} from '../ui';
import {Figure, type Character, type Pose} from './Figure';
import {InkDefs, type View} from './ink';
import {blinks, breathe, idle, layer} from './motions';

/**
 * One drawn character on the paper of a 2D shot. `x` and `y` are where the feet stand, in frame pixels;
 * `s` is the scale (0.4 is about 380 px tall). `at` is the frame it arrives on. `pose` gets the shot time in seconds
 * and is layered over a breathing idle; `move` can slide it (`dx`), flip or turn it (`sx`, -1 to 1) and fade it.
 */
export type Member = {
  who: Character; x: number; y?: number; s?: number; view?: View; flip?: boolean; at?: number;
  pose?: (t: number) => Pose; move?: (t: number) => {dx?: number; sx?: number; fade?: number};
};

/** Drawn characters standing on the paper, each rising in at its `at` frame with a soft shadow under the feet. */
export const Group: React.FC<{members: Member[]}> = ({members}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <InkDefs />
      {members.map(({who, x, y = 960, s = 0.4, view = 'front', flip, at = 0, pose, move}, i) => {
        const u = tween(frame, at, at + 16, 0, 1, easeOut);
        if (u <= 0) return null;
        const {dx = 0, sx = 1, fade = 1} = move?.(t) ?? {};
        // each one breathes and blinks on its own beat, so a group never moves in step
        const base = layer(idle(t, i * 0.37), breathe(t, i * 0.29), {blink: blinks((t + i * 1.7) % 4.6, 2.3)});
        return (
          <g key={i} opacity={u * fade} transform={`translate(${x + dx} ${y + (1 - u) * 26})`}>
            <ellipse cx={0} cy={0} rx={190 * s} ry={34 * s} fill="#3b2a1a" opacity={0.28} filter="url(#airbrush)" />
            <g transform={`scale(${(flip ? -1 : 1) * sx * s} ${s}) translate(0 -960)`}>
              <Figure who={who} view={view} pose={layer(base, pose?.(t) ?? {})} />
            </g>
          </g>
        );
      })}
    </svg>
  );
};
