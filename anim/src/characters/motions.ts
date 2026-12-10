import type {Pose} from './Figure';

// One named function per motion. Time comes in as a number, so every motion depends only on the frame.
// Motions stack with `layer`: a breath under a talk under a sit.

const wave = (t: number, shift = 0) => Math.sin((t + shift) * 2 * Math.PI);
const clamp01 = (u: number) => Math.min(1, Math.max(0, u));
/** Smooth 0 to 1 with no jump in speed at either end. */
export const smooth = (u: number) => {
  const v = clamp01(u);
  return v * v * (3 - 2 * v);
};

/**
 * Stacks motions. Angles and offsets add up; anything else (blink, look, held items) comes from the last pose
 * that sets it. So `layer(SIT, talk(t, 1), breathe(t))` sits, talks and breathes at once.
 */
export const layer = (...poses: Pose[]): Pose => poses.reduce<Pose>((a, b) => {
  const out: Pose = {...a, ...b};
  for (const k of ['head', 'y'] as const) if (a[k] !== undefined && b[k] !== undefined) out[k] = a[k]! + b[k]!;
  for (const k of ['armL', 'armR', 'legL', 'legR'] as const) if (a[k] && b[k]) out[k] = [a[k]![0] + b[k]![0], a[k]![1] + b[k]![1]];
  return out;
}, {});

/**
 * Side view. `t` counts strides: 1 is two steps. The arms trail the legs a little (follow-through), the elbow
 * bends on the forward swing, and the head dips on each step.
 */
export const walk = (t: number, size = 1): Pose => {
  const swing = 24 * size * wave(t);
  const lift = (s: number) => 34 * size * Math.max(0, wave(t, 0.25) * s); // the knee bends while the leg comes forward
  const arm = 19 * size * wave(t, -0.06);
  return {
    legL: [swing, lift(1)],
    legR: [-swing, lift(-1)],
    armL: [-arm, 12 + 10 * size * Math.max(0, -wave(t, -0.06))],
    armR: [arm, 12 + 10 * size * Math.max(0, wave(t, -0.06))],
    head: 1.4 * size * wave(t * 2, -0.12),
    y: 224 * (1 - Math.cos((swing * Math.PI) / 180)), // the hips sink when the legs are apart, so the feet stay down
  };
};

/** Side view, on a seat 0.26 m high for an adult. Draw the chair behind the figure. */
export const SIT: Pose = {legL: [86, 86], legR: [80, 80], y: 102};

/** Slow breathing for any view: the body rises a little and the head follows a beat later. `t` is in seconds. */
export const breathe = (t: number, shift = 0): Pose => ({y: -2.5 * wave(t / 3.6, shift), head: 0.7 * wave(t / 3.6, shift - 0.15)});

/** Small turns of the head and hands that keep a standing or sitting figure alive. `t` is in seconds. */
export const idle = (t: number, shift = 0): Pose => ({head: 1.6 * wave(t / 3.1, shift), armL: [2 * wave(t / 3.7, shift), 8], armR: [2 * wave(t / 4.1, shift), 8]});

/**
 * Side view: the near hand moves across the page, stops at the end of the line, and eases back with the pen
 * lifted. `t` is in seconds.
 */
export const write = (t: number): Pose => {
  const line = (t / 2.4) % 1;
  const back = clamp01((line - 0.82) / 0.18);
  const across = line < 0.82 ? smooth(line / 0.82) * 0.2 + (line / 0.82) * 0.8 : 1 - smooth(back);
  const pen = Math.sin(Math.PI * back); // up while the hand travels back
  return {armL: [26 + 10 * across + 0.8 * wave(t * 3.3) + 4 * pen, 62 - 8 * across - 6 * pen], armR: [34, 50], head: 9 + wave(t / 4) - 1.5 * pen};
};

/** Side view: the near hand rises and beats time while the figure talks. `amount` goes from 0 to 1. */
export const talk = (t: number, amount: number): Pose => ({armL: [8 + 46 * amount + 5 * amount * wave(t / 0.9), 14 + 44 * amount], armR: [5, 10], head: 3 * amount + 1.5 * wave(t / 2.6)});

/** Front view: the pointing arm (the figure's left) held out at the board, drifting slightly. `t` is in seconds. */
export const point = (t: number, amount = 1): Pose => ({armL: [amount * (84 + 4 * wave(t / 2.3)), 8 + 4 * amount * wave(t / 1.7, 0.2)], head: 2.5 * amount});

/** 0 to 1 with a small overshoot past 1, for a hand going up. */
export const pop = (u: number) => {
  const v = clamp01(u) - 1;
  return 1 + 2.7 * v * v * v + 1.7 * v * v;
};

/** True for a few frames around each blink time. Both are in seconds. */
export const blinks = (t: number, ...times: number[]) => times.some((at) => t >= at && t < at + 0.13);
