/** Ice that grows up under somebody and lifts them with it (page 13). */
import { timeAtProgress, type Bezier } from "../../ease-time";
import type { ActorLeg } from "../comic-types";
import type { PictureTiming } from "../timed-picture";

/** The curve a picture grows by (story-scenery.css, .sc-timed.is-growing). */
export const GROW_CURVE: Bezier = [0.25, 0.6, 0.35, 1];

/** Ice that grows straight up from its foot, all in percent of the panel. */
export interface GrowingIce {
  /** Across, and up from the panel's foot, where it stands on the ground. */
  foot: { x: number; bottom: number };
  /** How high it is as it starts, of its whole height (over 0). */
  from: number;
  at: number;
  ms: number;
}

/** The growing, for its picture. */
export const growingUp = ({
  foot,
  from,
  at,
  ms,
}: GrowingIce): PictureTiming["grow"] => ({
  from: { x: 1, y: from },
  about: { x: foot.x, y: 100 - foot.bottom },
  at,
  ms,
});

/** How many straight pieces a lift is cut into. */
const PIECES = 8;

/**
 * The legs of one who stands at `x`, `stands` up the panel, where `ice` grows
 * and ends up standing on it at `onIce`: still until it comes under the
 * feet, then up just as it grows. `spot`: where the figure ends its panel.
 */
export function liftedBy(
  ice: GrowingIce,
  { x, stands, onIce }: { x: number; stands: number; onIce: number },
  spot: { x: number; bottom: number },
): ActorLeg[] {
  const whole = onIce - ice.foot.bottom;
  /** How far along its growing it is as it reaches `bottom`. */
  const progress = (bottom: number) =>
    ((bottom - ice.foot.bottom) / whole - ice.from) / (1 - ice.from);
  const reached = (bottom: number) =>
    Math.round(ice.at + ice.ms * timeAtProgress(GROW_CURVE, progress(bottom)));
  const up = (i: number) => stands + ((onIce - stands) * i) / PIECES;
  return Array.from({ length: PIECES }, (_, i) => ({
    at: reached(up(i)),
    ms: reached(up(i + 1)) - reached(up(i)),
    to: { x: x - spot.x, up: up(i + 1) - spot.bottom },
  }));
}
