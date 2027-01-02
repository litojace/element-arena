/** One that hangs on Coilemur's tail: the tail gives like a spring, and whoever
 *  is stuck to it goes along, its weight a moment late. */
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { clamp } from "../../../engine/time";
import type { Actor } from "../cast/roof-actors";
import type { CoilTail } from "../props/coil-tail";

/** How far off its place the one on it is, in champion's heights to the
 *  picture's right and up, and how far turned, in degrees, clockwise. */
export interface Swing {
  right: number;
  up: number;
  turn: number;
}
/** Champion's heights in one of the tail's own units. */
const UNIT = BODY_ART_IN_RIG / RIG_TALL;
/** This share of the way along it holds, and how much sooner the tail's tip
 *  gives than its root. */
const HOLDS_AT = 0.8,
  GIVES = 1.5;

export const swungTail = (
  tail: CoilTail,
  { right, up }: Pick<Swing, "right" | "up">,
): CoilTail => ({
  ...tail,
  spine: tail.spine.map(([x, y, half], i) => {
    const last = tail.spine.length - 1,
      // (From the last of it that lies on the floor.)
      from = Math.max(0, (tail.lies ?? 0) - 1),
      k = Math.max(0, (i - from) / (last * HOLDS_AT - from)) ** GIVES;
    return [x + (right * k) / UNIT, y - (up * k) / UNIT, half] as const;
  }),
});
/** The same tail, its owner so much nearer to what it holds, in heights: what
 *  lies on the floor is drawn together. */
export function comesUp(tail: CoilTail, by: number): CoilTail {
  const { spine, lies = 0 } = tail,
    long = spine[lies - 1][0];
  return {
    ...tail,
    spine: spine.map(([x, y, half], i) => {
      const k = i < lies ? x / long : 1;
      return [x + (k * by) / UNIT, y, half] as const;
    }),
  };
}
/** The same tail, its owner so high off the floor: what lies there stays there,
 *  and so does what stands up from it. */
export const rootRises = (tail: CoilTail, by: number): CoilTail => ({
  ...tail,
  spine: tail.spine.map(([x, y, half], i) =>
    i ? ([x, y + by / UNIT, half] as const) : ([x, y, half] as const),
  ),
});
export const swungAlong = (
  it: Actor,
  { right, up, turn }: Swing,
): Pick<Actor, "at" | "tilt"> => ({
  at: { ...it.at, x: it.at.x + right, up: it.at.up + up },
  tilt: (it.tilt ?? 0) + turn,
});
/** Its own weight: long at the bottom of a swing, short at its top. */
const HEAVY = 0.9,
  MOST = 0.07;
export const weighs = (s: MoveStage, { up }: Pick<Swing, "up">) => {
  const long = clamp(-up * HEAVY, -MOST, MOST);
  s.squash(1 - long, 1 + long);
};
const TURN = Math.PI * 2;
/** A swing that repeats: so far each way, so many times a second; it goes up
 *  and down twice while it goes to and fro once. */
export const toAndFro = (
  t: number,
  { far, high, turn, pace }: Record<"far" | "high" | "turn" | "pace", number>,
): Swing => ({
  right: far * Math.sin(TURN * pace * t),
  up: high * Math.sin(TURN * 2 * pace * t - 0.8),
  turn: turn * Math.sin(TURN * pace * t - 0.6),
});
export const together = (...all: readonly Swing[]): Swing =>
  all.reduce((a, b) => ({
    right: a.right + b.right,
    up: a.up + b.up,
    turn: a.turn + b.turn,
  }));
