// The fire in its brazier, about the middle of the rim: three tongues that
// reach up into its foot, and the loose ones its temper throws over the side.
import type { Ctx } from "../kit/brush";
import { paintFire, type Lick, type Lock } from "./fire";

interface Tongue {
  lock: Lock;
  lick: Lick;
}
const tongue = (swing: number, late: number, lock: Lock): Tongue => ({
  lock,
  lick: { swing, late },
});
/** How many drawings a beat of it has, and how many of those a second. */
export const BEATS = 6;
export const PACE = 9;
const FIRE: Tongue[] = [
  tongue(7, 0.1, [
    [-30, -5, 0, 10],
    [-35, 7, 0, 9],
    [-29, 22, 0, 5.4],
    [-36, 39, 0, 1.8],
  ]),
  tongue(7, 0.55, [
    [29, -5, 0, 10],
    [35, 6, 0, 9],
    [30, 20, 0, 5.4],
    [37, 36, 0, 1.8],
  ]),
  tongue(8, 0.8, [
    [0, -4, 4, 14],
    [4, 13, 4, 14],
    [-4, 34, 4, 9.5],
    [3, 62, 4, 3],
  ]),
];
export const paintFlames = (ctx: Ctx, beat: number) =>
  paintFire(ctx, FIRE, beat / BEATS, 5);

/** One that leaps out over the side, from its root. */
const LEAP = tongue(8, 0.2, [
  [0, 0, 0, 9],
  [9, 13, 0, 10],
  [7, 32, 0, 7],
  [17, 54, 0, 2.2],
]);
export const LEAP_BEATS = 4;
export const paintLeap = (ctx: Ctx, beat: number) =>
  paintFire(ctx, [LEAP], beat / LEAP_BEATS);
/** What burns on a marshmallow left in too long, from its middle. */
const ABLAZE = [
  tongue(5, 0, [
    [-9, 4, 0, 7],
    [-13, 15, 0, 6],
    [-9, 29, 0, 1.6],
  ]),
  tongue(5, 0.4, [
    [6, 5, 0, 10],
    [8, 19, 0, 8.5],
    [2, 33, 0, 4.6],
    [7, 46, 0, 1.6],
  ]),
];
export const paintAblaze = (ctx: Ctx, beat: number) =>
  paintFire(ctx, ABLAZE, beat / LEAP_BEATS, 6);
