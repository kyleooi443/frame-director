import {useId} from 'react';
import {IdPrefix, Line, limb, Mirror, Part, SKIN, type View} from './ink';

// The shared paper puppet. Every character has the same joints, so one motion works for all of them.
// Units: an adult is 960 tall. x = 0 is the center line, y = 0 the top of the head, y = 960 the soles.

type Turn = [number, number]; // degrees at the shoulder or hip, then at the elbow or knee

/** Positive angles swing a limb outward in the front and back views, and forward in the side view. `_L` is the character's own left. */
export type Pose = {
  head?: number; armL?: Turn; armR?: Turn; legL?: Turn; legR?: Turn; blink?: boolean;
  /** Moves the whole body down, in units. Sitting needs about 100. */
  y?: number;
  /** Turns only the head to another view, such as looking at the viewer while walking sideways. */
  look?: View;
  /** A drawing in the hand. (0, 40) is the palm. One that `hangs` stays upright while the arm swings. */
  holdL?: Held; holdR?: Held;
};

type Held = {item: React.ReactNode; hangs?: boolean};

export type Character = {
  name: string;
  /** Height against an adult of 960 units. */
  scale: number;
  /** Extra head size, for children. */
  headScale?: number;
  sleeve: {color: string; light: string; w: [number, number, number]; length: number; cuff?: string};
  trousers?: {color: string; light: string};
  shoe: {color: string; light: string; bareFoot?: boolean};
  Body: React.FC<{view: View}>;
  /** Drawn over the arms, such as a shawl. */
  Over?: React.FC<{view: View}>;
  Head: React.FC<{view: View; blink?: boolean}>;
};

const Arm: React.FC<{id: string; who: Character; view: View; turn: Turn; held?: Held}> = ({id, who, view, turn: [shoulder, elbow], held}) => {
  const {color, light, w, length, cuff} = who.sleeve;
  const {d, end} = limb(116, length - 116, elbow, w);
  return (
    <g transform={`rotate(${shoulder})`}>
      <g transform={`translate(${end[0]} ${end[1]}) rotate(${elbow})`}>
        {held ? <g transform={held.hangs ? `rotate(${-shoulder - elbow} 0 40)` : undefined}>{held.item}</g> : null}
        {/* The thumb points at the body from the front, and forward from the side. */}
        <Mirror on={view === 'side'}>
          <Part
            id={`hand_${id}`}
            d={view === 'back'
              ? 'M-24 -30 C-36 26 -32 64 -4 70 C22 70 32 40 25 -30 Z'
              : 'M-24 -30 C-36 22 -34 60 -10 68 C8 72 19 62 21 47 C35 48 41 35 36 21 C33 10 27 2 25 -30 Z'}
            fill={SKIN} shade={0.35} ink={9}
          >
            {view === 'back' ? null : <><Line d="M21 47 C20 38 16 32 10 30" w={3} /><Line d="M-12 66 C-14 58 -13 52 -10 47" w={3} /></>}
          </Part>
        </Mirror>
        {cuff ? <Part id={`cuff_${id}`} d={`M${-w[2] / 2 + 3} -14 H${w[2] / 2 - 3} V13 C14 19 -14 19 ${-w[2] / 2 + 3} 13 Z`} fill={cuff} shade={0.35} ink={8} /> : null}
      </g>
      <Part id={`sleeve_${id}`} d={d} fill={color} light={light}>
        <g transform={`translate(0 116) rotate(${elbow / 2})`}>
          <Line d={`M${-w[1] / 2} -8 C${-w[1] / 4} 3 2 5 12 -1`} />
          <Line d={`M${-w[1] / 2} 13 C${-w[1] / 4} 20 -6 21 2 17`} w={3} />
          <Line d={`M${w[1] / 2} -16 C${w[1] / 3} -8 ${w[1] / 5} -5 8 -6`} w={3} />
        </g>
      </Part>
    </g>
  );
};

const Leg: React.FC<{id: string; who: Character; view: View; turn: Turn}> = ({id, who, view, turn: [hip, knee]}) => {
  if (!who.trousers) return null;
  // Knees bend the other way from elbows.
  const {d, end} = limb(112, 112, -knee, [94, 92, 88]);
  const side = view === 'side';
  const foot = side
    ? 'M-46 -14 C-84 -4 -108 14 -106 40 L46 40 C54 22 52 4 46 -14 Z'
    : 'M-46 -14 C-60 10 -62 38 -41 40 L39 40 C57 38 55 10 46 -14 Z';
  const slipper = side
    ? 'M-104 22 C-108 34 -106 40 -98 40 L46 40 C52 36 52 30 50 24 L-20 24 C-36 4 -70 2 -104 22 Z'
    : 'M-57 16 C-62 32 -56 40 -41 40 L39 40 C54 40 58 32 53 16 C22 2 -26 2 -57 16 Z';
  return (
    <g transform={`rotate(${hip})`}>
      {/* From the side, the ankle keeps the sole almost level. */}
      <g transform={`translate(${end[0]} ${end[1]}) rotate(${side ? -knee + 0.8 * (knee - hip) : -knee})`}>
        <Part id={`foot_${id}`} d={foot} fill={who.shoe.bareFoot ? SKIN : who.shoe.color} light={who.shoe.bareFoot ? undefined : who.shoe.light} />
        {who.shoe.bareFoot ? <Part id={`slipper_${id}`} d={slipper} fill={who.shoe.color} light={who.shoe.light} ink={8} /> : null}
      </g>
      <Part id={`leg_${id}`} d={d} fill={who.trousers.color} light={who.trousers.light}>
        <g transform={`translate(0 112) rotate(${-knee / 2})`}>
          <Line d="M2 -30 C4 10 2 60 2 108" w={3} />
          <Line d="M-46 72 C-34 80 -24 82 -14 80" />
          <Line d="M46 48 C36 57 28 61 20 61" w={3} />
        </g>
      </Part>
    </g>
  );
};

/** Place inside an <svg> that also holds <InkDefs />. */
export const Figure: React.FC<{who: Character; view: View; pose?: Pose}> = ({who, view, pose = {}}) => {
  const {armL = [0, 0], armR = [0, 0], legL = [0, 0], legR = [0, 0]} = pose;
  const {Body, Over, Head} = who;
  const side = view === 'side';
  // From the front, the character's own right is on the viewer's left. From behind it is the other way round.
  const [near, far] = view === 'front' ? (['R', 'L'] as const) : (['L', 'R'] as const);
  const turns = {armL, armR, legL, legR};
  const arm = (s: 'L' | 'R') => <Arm id={s} who={who} view={view} turn={[turns[`arm${s}`][0] + (side ? 2 : 11), turns[`arm${s}`][1]]} held={pose[`hold${s}`]} />;
  const leg = (s: 'L' | 'R') => <Leg id={s} who={who} view={view} turn={turns[`leg${s}`]} />;
  return (
    <IdPrefix.Provider value={useId()}>
      <g transform={`translate(0 960) scale(${who.scale}) translate(0 ${(pose.y ?? 0) - 960})`}>
        {side ? (
          <>
            <g transform="translate(-6 404)">{arm(far)}</g>
            <g transform="translate(-4 698)">{leg(far)}</g>
            <g transform="translate(4 698)">{leg(near)}</g>
            <Body view={view} />
            <g transform="translate(12 404)">{arm(near)}</g>
          </>
        ) : (
          <>
            <g transform="translate(-60 698)">{leg(near)}</g>
            <g transform="translate(60 698)"><Mirror>{leg(far)}</Mirror></g>
            <Body view={view} />
            <g transform="translate(-130 402)">{arm(near)}</g>
            <g transform="translate(130 402)"><Mirror>{arm(far)}</Mirror></g>
          </>
        )}
        {Over ? <Over view={view} /> : null}
        <g transform={`translate(0 356) rotate(${pose.head ?? 0}) scale(${who.headScale ?? 1}) translate(0 -356)`}>
          <Head view={pose.look ?? view} blink={pose.blink} />
        </g>
      </g>
    </IdPrefix.Provider>
  );
};
