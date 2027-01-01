/**
 * How a floating champion (HOVERING) hovers over its ground: how high, its slow
 * bob, and how it comes down and goes up again. It comes down to sit and when
 * it is knocked out, never in one frame (tests/unit/hover.test.ts).
 */
import type { CharacterId } from "@arena/shared";
import { HOVERING } from "../creature-design";
import { ease } from "./champion-moves";
import type { AnimationState } from "./controller";
import { stillAloft } from "./fainting";

/** How high it hovers at rest, rig units. */
export const HOVER_LIFT = 6;
/** How long it takes to float up again once it isn't out any more (s). */
const FLOATS_UP = 0.4;
/** How many ms its bob takes for one radian. */
const BOB_PACE: Partial<Record<CharacterId, number>> = {
  lumoth: 310,
  duskveil: 260,
};
const bobPace = (character: CharacterId) => BOB_PACE[character] ?? 520;
/** Its slow bob about its hover, rig units. */
export const hoverBob = (character: CharacterId, now: number) =>
  Math.sin(now / bobPace(character)) * (character === "lumoth" ? 1.8 : 3);

/**
 * The first moment from `now` on when `character`'s bob brings it nearest the
 * ground: what a picture of it is stood by, so that it never sinks through
 * its line. `now` itself for one on the ground.
 */
export function lowestBob(
  character: CharacterId,
  state: AnimationState,
  now: number,
) {
  const hovers =
    HOVERING.includes(character) && state !== "defeat" && state !== "sit";
  if (!hovers) return now;
  const turn = 2 * Math.PI,
    lowest = 1.5 * Math.PI,
    at = now / bobPace(character);
  return (at + ((((lowest - at) % turn) + turn) % turn)) * bobPace(character);
}

/** What brings it down. */
export interface Lands {
  /** How far down it sits (0–1). */
  seated: number;
  /** How many seconds it has been knocked out for, if it is. */
  out?: number;
}
/** How much of its hover a floating champion has, from frame to frame. */
export class Hover {
  /** What it had in the last frame, and as it was knocked out. */
  private last = 1;
  private fellFrom?: number;
  /** What it still lacked when it was last out, and when that was (ms). */
  private low = { lacks: 0, at: 0 };

  constructor(private readonly character: CharacterId) {}

  /** That share (0–1) at `now`, ms. */
  share(now: number, { seated, out }: Lands) {
    if (!HOVERING.includes(this.character)) return 0;
    this.last =
      out === undefined
        ? this.floatsUp(now) * (1 - seated)
        : this.falls(now, out);
    return this.last;
  }
  /** It sinks with its fall, from where it was: a seat is on the ground. */
  private falls(now: number, out: number) {
    this.fellFrom ??= this.last;
    const left = this.fellFrom * stillAloft(out);
    this.low = { lacks: 1 - left, at: now };
    return left;
  }
  private floatsUp(now: number) {
    this.fellFrom = undefined;
    const since = (now - this.low.at) / 1000;
    // (A scene played again begins at an earlier time: nothing is left.)
    return since < 0 ? 1 : 1 - this.low.lacks * (1 - ease(since, 0, FLOATS_UP));
  }
}
