/** Riding down chapter 2's ice: along the ridge of a slide, as it curves. */
import type { ActorLeg } from "../comic-types";

/** A point a rider passes: where its feet are then, in percent of the panel. */
export interface RidePoint {
  x: number;
  bottom: number;
}

/** When a ride starts, ms into its panel, and how long it takes. */
export interface RideTimes {
  at: number;
  ms: number;
}

/** How long one straight piece of a ride is, ms: too short to be seen as one
 *  (each eases in and out by itself, comic-timing.ts wayAt). */
const PIECE_MS = 60;

/** Where a ride along `line` is after `share` of its length. */
export function alongRide(line: readonly RidePoint[], share: number) {
  // (A panel is two and a half times as wide as it is high.)
  const long = line
    .slice(1)
    .map((p, i) =>
      Math.hypot((p.x - line[i].x) * 2.5, p.bottom - line[i].bottom),
    );
  let left = share * long.reduce((sum, l) => sum + l, 0);
  let i = 0;
  while (i < long.length - 1 && left > long[i]) left -= long[i++];
  const k = Math.min(1, left / long[i]);
  const [a, b] = [line[i], line[i + 1]];
  return {
    x: a.x + (b.x - a.x) * k,
    bottom: a.bottom + (b.bottom - a.bottom) * k,
  };
}

/** How a ride goes: off the top, faster and faster to the end (into water),
 *  or slowing down again where the ice runs out flat. */
const PACE = {
  faster: (k: number) => k ** 2,
  runsOut: (k: number) => k * k * (3 - 2 * k),
};

/**
 * The legs of a rider down `line`, from its top at `at` ms to its end, `ms`
 * later. Its spot is the line's end: a still, and a page fading out, have it
 * there.
 */
export function rideDown(
  line: readonly RidePoint[],
  { at, ms, pace }: RideTimes & { pace: keyof typeof PACE },
): ActorLeg[] {
  const end = line[line.length - 1];
  const pieces = Math.round(ms / PIECE_MS);
  // (Whole ms, so that each piece begins as the one before it ends.)
  const begins = (i: number) => at + Math.round((i * ms) / pieces);
  return Array.from({ length: pieces }, (_, i) => {
    const point = alongRide(line, PACE[pace]((i + 1) / pieces));
    return {
      at: begins(i),
      ms: begins(i + 1) - begins(i),
      to: { x: point.x - end.x, up: point.bottom - end.bottom },
    };
  });
}
