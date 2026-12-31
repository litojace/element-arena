/** What a shadow falls on: the lamps hang over the bench, so it lies straight
 *  below whoever throws it, on the bench's top or on the floor, never on the
 *  one in the air. */
import { clamp, ease, mix } from "../../../engine/time";
import { BENCH } from "../kitchen-map";
import type { Place } from "./lens";

/** Feet this near a surface stand on it. */
const STANDS = 0.004;
/** Who works at the bench from behind stands as high as its top: that far back
 *  it counts as the bench, and its back edge hides the rest. */
const BEHIND = 0.35;
const overTheBench = ({ x, y }: Place) =>
  x > BENCH.left &&
  x < BENCH.right &&
  y > BENCH.back - BEHIND &&
  y < BENCH.front;
/** What lies under a place: the bench's top if it is over the bench. */
export const groundUnder = (at: Place) =>
  at.up >= BENCH.tall - STANDS && overTheBench(at) ? BENCH.tall : 0;

/** So high, in units, a figure's shadow is as wide, soft and pale as it gets. */
const HIGH = 0.9,
  PALEST = 0.3,
  WIDEST = 1.4;
/** One figure's shadow on one surface. */
export interface FallenShadow {
  on: "bench" | "floor";
  /** Its middle. */
  at: Place;
  /** 1 under who stands there, less the higher they are. */
  dark: number;
  /** Against its size under who stands. */
  wide: number;
  /** How much of its dark core is left, 0 to 1. */
  core: number;
}
/** From so far inside the bench's edge to so far past it, in units, a shadow
 *  goes over from the bench's top to the floor. */
const GOES_OVER = [-0.1, 0.25] as const;
/** How much of it is on the floor already, 0 to 1. */
function pastTheEdge({ x, y, up }: Place) {
  if (up < BENCH.tall - STANDS) return 1;
  const past = Math.max(x - BENCH.right, BENCH.left - x, y - BENCH.front);
  return ease(past, ...GOES_OVER);
}
/** The shadows of one whose feet are at `foot`, in the air: one straight below
 *  them, or as they pass the bench's edge one that goes and one that comes.
 *  None for who stands. */
export function shadowsInAir(foot: Place): FallenShadow[] {
  if (foot.up - groundUnder(foot) <= STANDS) return [];
  const past = pastTheEdge(foot);
  return (
    [
      ["floor", 0, past],
      ["bench", BENCH.tall, 1 - past],
    ] as const
  ).flatMap(([on, up, share]) => {
    if (share <= 0) return [];
    const high = clamp((foot.up - up) / HIGH);
    return {
      ...{ on, at: { ...foot, up } },
      dark: share * mix(1, PALEST, high),
      wide: mix(1, WIDEST, high),
      core: 1 - high,
    };
  });
}
