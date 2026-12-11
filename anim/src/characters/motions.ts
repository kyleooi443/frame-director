import type {Pose} from './Figure';

// One named function per motion. Time comes in as a number, so every motion depends only on the frame.

const wave = (t: number, shift = 0) => Math.sin((t + shift) * 2 * Math.PI);

/** Side view. `t` counts strides: 1 is two steps. */
export const walk = (t: number, size = 1): Pose => {
  const swing = 24 * size * wave(t);
  const lift = (s: number) => 34 * size * Math.max(0, wave(t, 0.25) * s); // the knee bends while the leg comes forward
  return {
    legL: [swing, lift(1)],
    legR: [-swing, lift(-1)],
    armL: [-swing * 0.8, 12],
    armR: [swing * 0.8, 12],
    head: wave(t * 2) * 1.2,
    y: 224 * (1 - Math.cos((swing * Math.PI) / 180)), // the hips sink when the legs are apart, so the feet stay down
  };
};

/** Side view, on a seat 0.26 m high for an adult. Draw the chair behind the figure. */
export const SIT: Pose = {legL: [86, 86], legR: [80, 80], y: 102};

/** Small turns of the head and hands that keep a standing or sitting figure alive. `t` is in seconds. */
export const idle = (t: number, shift = 0): Pose => ({head: 1.6 * wave(t / 3.1, shift), armL: [2 * wave(t / 3.7, shift), 8], armR: [2 * wave(t / 4.1, shift), 8]});

/** Side view: the near hand moves across the page and returns at the end of each line. `t` is in seconds. */
export const write = (t: number): Pose => {
  const line = (t / 2.4) % 1;
  const across = line < 0.85 ? line / 0.85 : (1 - line) / 0.15;
  return {armL: [26 + 10 * across + 0.8 * wave(t * 3.3), 62 - 8 * across], armR: [34, 50], head: 9 + wave(t / 4)};
};

/** Side view: the near hand rises and beats time while the figure talks. `amount` goes from 0 to 1. */
export const talk = (t: number, amount: number): Pose => ({armL: [8 + 46 * amount + 5 * amount * wave(t / 0.9), 14 + 44 * amount], armR: [5, 10], head: 3 * amount + 1.5 * wave(t / 2.6)});

/** True for a few frames around each blink time. Both are in seconds. */
export const blinks = (t: number, ...times: number[]) => times.some((at) => t >= at && t < at + 0.13);

/** Seen from behind: the knees rise in turn on a slope or stairs. `t` is in seconds. */
export const climb = (t: number): Pose => ({legL: [0, 14 * Math.max(0, wave(t * 0.95))], legR: [0, 14 * Math.max(0, -wave(t * 0.95))], armL: [4, 6], armR: [4 + 3 * wave(t * 0.95), 8], head: 1.2 * wave(t * 0.95), y: 5 * Math.abs(wave(t * 0.95))});
