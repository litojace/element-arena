/**
 * How far a Storm Twin has sunk, and its way there and back: it falls, gets up
 * again when it is revived, and lies down for good once both are beaten. Each
 * way starts from where the last had brought it, so one that falls while it
 * rises never jumps. Looks only: whether it can be hit is the server's.
 */
import { clamp, lerp, smooth } from "../boss-redesign/kit/color";

export interface TwinStance {
  /** 0 it floats, 1 it has sunk all the way. */
  sunk: number;
  /** How deep that is (rig units under where it floats). */
  depth: number;
  alpha: number;
  /** How far its color and its light are out: 1 is a fallen one's gray. */
  gray: number;
}
/** What the battle says of it. */
export interface TwinFate {
  /** Down, waiting to be revived, and for how long (s). */
  down: boolean;
  downAge: number;
  /** Both beaten, and for how long (s). */
  dead: boolean;
  deadAge: number;
}
type Way = "up" | "down" | "beaten";

const ENDS: Record<Way, TwinStance> = {
  up: { sunk: 0, depth: 40, alpha: 1, gray: 0 },
  down: { sunk: 1, depth: 40, alpha: 0.5, gray: 1 },
  beaten: { sunk: 1, depth: 62, alpha: 1, gray: 1 },
};
/** Seconds it takes to sink, and to be back up. */
const SINKS = 0.9,
  RISES = 0.45;
/** It can be hit the moment it is revived: by now it is whole and in color (s). */
const LIT = 0.2;
/** Reduce motion: it fades nearly out where it is, and back in where it goes. */
const CALM = { turns: 0.1, faint: 0.2, done: 0.3 };

const wayOf = (f: TwinFate): Way =>
  f.dead ? "beaten" : f.down ? "down" : "up";
const ageOf = (f: TwinFate) =>
  f.dead ? f.deadAge : f.down ? f.downAge : Infinity;

/** From one stance to another way's end, `age` seconds after it set off. */
function between(from: TwinStance, way: Way, age: number): TwinStance {
  const to = ENDS[way],
    k = smooth(0, way === "up" ? RISES : SINKS, age),
    lit = way === "up" ? smooth(0, LIT, age) : k;
  return {
    sunk: lerp(from.sunk, to.sunk, k),
    // Afloat it has no depth yet, and going up it needs no other.
    depth:
      way === "up"
        ? from.depth
        : from.sunk > 0
          ? lerp(from.depth, to.depth, k)
          : to.depth,
    alpha: lerp(from.alpha, to.alpha, lit),
    // Its light goes out with the blow, and comes on as it rises.
    gray: way === "up" ? lerp(from.gray, 0, lit) : 1,
  };
}
/** The same with nothing moving. */
function calmly(from: TwinStance, way: Way, age: number): TwinStance {
  const { turns, faint, done } = CALM,
    to = ENDS[way];
  return age < turns
    ? { ...from, alpha: lerp(from.alpha, faint, smooth(0, turns, age)) }
    : { ...to, alpha: lerp(faint, to.alpha, smooth(turns, done, age)) };
}
/** Where it is when nothing is known of what came before. */
export const stanceAt = (f: TwinFate, reduced: boolean) =>
  between(ENDS.up, wayOf(f), reduced ? Infinity : ageOf(f));

/** Follows one twin through the fight. */
export class TwinStances {
  private way?: Way;
  private from = ENDS.up;
  private now = ENDS.up;
  private age = 0;

  /**
   * Its stance this frame, `dt` seconds after the last. `missed`: the frames
   * before were not seen (it joined, or came back), so nothing is played again.
   */
  follow(fate: TwinFate, dt: number, reduced: boolean, missed = false) {
    const way = wayOf(fate);
    if (this.way === undefined || missed) {
      this.from = ENDS.up;
      this.age = reduced ? Infinity : ageOf(fate);
    } else if (way !== this.way) {
      this.from = this.now;
      this.age = 0;
    } else this.age += clamp(dt, 0, 1);
    this.way = way;
    this.now = (reduced ? calmly : between)(this.from, way, this.age);
    return this.now;
  }
}
