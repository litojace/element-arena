/** A knock from inside: the box leaps off what it stands on, in one piece and
 *  shut, and comes down hard, with a squash and two puffs of dust. */
import type { Point } from "../engine/arms";
import type { BoxPose } from "../engine/studio";
import { bump, clamp, jolt } from "../engine/time";
import { BOX } from "./box-size";

export interface Jump {
  at: number;
  /** How far up, in the place's units, and how long it is in the air. */
  high: number;
  lasts: number;
}
/** A jump this high raises dust and shakes the box from side to side. */
const HARD = 12;
/** As a share of its height, by how high it leapt: a stretch as it leaves,
 *  and a squash as it lands. */
const STRETCHES = 0.004,
  SQUASHES = 0.0075,
  SQUASHED_S = 0.16;
const TIPS = 0.0028;

const landsAt = ({ at, lasts }: Jump) => at + lasts;

/** How it stands at `t`. Its lid is part of it: nothing opens. */
export function jumping(t: number, jumps: readonly Jump[]): BoxPose {
  const pose = { hop: 0, tip: 0, lid: 0, squash: 0 };
  for (const jump of jumps) {
    const { at, high, lasts } = jump,
      k = clamp((t - at) / lasts);
    pose.hop += high * 4 * k * (1 - k);
    pose.squash +=
      high *
      (SQUASHES * bump(t, landsAt(jump), landsAt(jump) + SQUASHED_S) -
        STRETCHES * Math.sin(Math.PI * k));
    if (t > at + 0.02) pose.tip += TIPS * high * jolt(t, at, 30, 8);
  }
  return pose;
}
/** The dust of the hard ones, on each side of its foot at `foot`. */
export const jumpDust = (t: number, jumps: readonly Jump[], foot: Point) =>
  jumps
    .filter(({ high }) => high >= HARD)
    .flatMap((jump) =>
      [-1, 1].map((side) => ({
        x: foot.x + side * (BOX.half + 5),
        y: foot.y,
        age: t - landsAt(jump),
      })),
    );
