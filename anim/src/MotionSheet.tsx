import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Figure, type Character, type Pose} from './characters/Figure';
import {Pen, Pointer, Suitcase} from './characters/held';
import {INK, InkDefs, type View} from './characters/ink';
import {SIT, blinks, breathe, idle, layer, point, pop, smooth, talk, walk, write} from './characters/motions';
import {CAST} from './characters/cast';
import {Paciano} from './characters/Paciano';
import {Pepe} from './characters/Pepe';
import {Rizal, YoungRizal} from './characters/Rizal';
import {STUDENTS} from './characters/Students';
import {Teodora} from './characters/Teodora';
import {PaperGrain} from './look/PaperGrain';

// The stage 3 pose sheet, moving: every pose the scenes use, as the motion it is part of. One 8 s loop.

const suitcase = {holdL: {item: <Suitcase />, hangs: true}};
/** 0 at the ends of the loop, 1 in the middle, with eased ramps between `a` and `b` (fractions of the loop). */
const hold = (u: number, a: number, b: number) => smooth((u - a) / 0.08) * (1 - smooth((u - b) / 0.08));

type Cell = {label: string; who: Character; view: View; flip?: boolean; seat?: boolean; pose: (t: number, u: number) => Pose};

const CELLS: Cell[] = [
  {label: 'Rizal at 20', who: YoungRizal, view: 'front', pose: (t) => layer(idle(t), breathe(t), {blink: blinks(t % 8, 1.2, 4.6, 6.9)})},
  {label: 'Walks with a suitcase', who: YoungRizal, view: 'side', flip: true, pose: (t) => layer(walk(t * 0.875), suitcase, breathe(t))},
  {
    label: 'Looks back', who: YoungRizal, view: 'side', flip: true,
    // walks, slows to a stop, looks back over the shoulder (the swap hides in a blink), then walks on
    pose: (t, u) => {
      const back = u > 0.36 && u < 0.7;
      const amp = 1 - hold(u, 0.3, 0.7);
      return layer(walk(t * 0.875, amp), suitcase, breathe(t), back ? {look: 'front', head: -4} : {}, {blink: blinks(t % 8, 2.86, 5.58)});
    },
  },
  {label: 'Paciano sits and talks', who: Paciano, view: 'side', flip: true, seat: true, pose: (t, u) => layer(SIT, talk(t, 0.3 + 0.7 * hold(u, 0.1, 0.8)), breathe(t), {blink: blinks(t % 8, 2.1, 5.4)})},
  {
    label: 'Pepe sits, head down', who: Pepe, view: 'side', seat: true,
    pose: (t, u) => {
      const down = hold(u, 0.25, 0.8);
      return layer(SIT, {head: 5 - 19 * down, armL: [24 * down, 12 + 18 * down], armR: [4, 8]}, breathe(t, 0.4), {blink: blinks(t % 8, 1.1) || (u > 0.45 && u < 0.8)});
    },
  },
  {label: 'Rizal writes', who: Rizal, view: 'side', flip: true, seat: true, pose: (t) => layer(SIT, write(t), {holdL: {item: <Pen />}}, breathe(t, 0.2), {blink: blinks(t % 8, 3.3, 6.2)})},
  {
    label: 'Rizal teaches', who: Rizal, view: 'front',
    pose: (t, u) => {
      const p = 1 - hold(u, 0.42, 0.62);
      return layer(idle(t), point(t, p), breathe(t), {head: -3 * (1 - p), holdL: {item: <Pointer />}, blink: blinks(t % 8, 1.6, 5.9)});
    },
  },
  {
    label: 'Student raises a hand', who: STUDENTS[0], view: 'back',
    pose: (t, u) => {
      const h = pop((u - 0.2) / 0.07) * (1 - smooth((u - 0.7) / 0.12));
      return layer(idle(t, 0.3), breathe(t, 0.5), {armR: [100 * h, 62 * h]});
    },
  },
  {label: 'Students', who: STUDENTS[1], view: 'back', pose: (t) => layer(idle(t, 0.6), breathe(t, 0.7))},
  {label: 'Teodora walks', who: Teodora, view: 'side', pose: (t) => layer(walk(t * 0.75, 0.6), {head: -5}, breathe(t, 0.1), {blink: blinks(t % 8, 3.7)})},
];

export const MotionSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const u = frame / durationInFrames;
  return (
    <AbsoluteFill style={{backgroundColor: '#dcdad6'}}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <InkDefs />
        {CELLS.map(({label, who, view, flip, seat, pose}, i) => (
          <g key={label} transform={`translate(${200 + (i % 5) * 380} ${30 + Math.floor(i / 5) * 530}) scale(0.48)`}>
            {seat ? <rect x={-120 * who.scale} y={960 - 152 * who.scale} width={200 * who.scale} height={152 * who.scale} fill="#8a5a38" stroke={INK} strokeWidth={10} /> : null}
            <g transform={`scale(${flip ? -1 : 1} 1)`}><Figure who={who} view={view} pose={pose(t, u)} /></g>
            <text y={1024} textAnchor="middle" fontFamily="Georgia, serif" fontSize={38} fill={INK}>{label}</text>
          </g>
        ))}
      </svg>
      <PaperGrain />
    </AbsoluteFill>
  );
};

/** The supporting cast, front and side, laid out like the human director's cast sheet (2026-12-10). */
export const CastSheet: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#dcdad6'}}>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <InkDefs />
      {CAST.map(([label, who], i) => (
        <g key={who.name} transform={`translate(${125 + (i % 8) * 238} ${36 + Math.floor(i / 8) * 355}) scale(0.3)`}>
          <g transform="translate(-120 0)"><Figure who={who} view="front" pose={{}} /></g>
          <g transform="translate(140 0)"><Figure who={who} view="side" pose={{}} /></g>
          <text y={1012} textAnchor="middle" fontFamily="Georgia, serif" fontSize={54} fill={INK}>{label}</text>
        </g>
      ))}
    </svg>
    <PaperGrain />
  </AbsoluteFill>
);
