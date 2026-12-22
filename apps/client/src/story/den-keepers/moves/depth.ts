/**
 * Who is in front of whom (docs/den-keepers.md, "Who is in front"): whoever
 * stands lower on the floor, clearly, and nobody else. Those at rest stand
 * on one row (rooms/slots.ts REST_Y); whoever goes along the floor goes
 * behind them all, well up from their feet; and whoever flies is between
 * the two, over its own shade.
 */
import type { Sample, Stretch } from "./ride";

/** Where one walks along the lane: behind those who rest on it. */
export const TRACK_Y = 465;
/** Where a flier's shade lies, and so how near it is. */
export const AIR_Y = 477;

/** How near a body is on this stretch, to draw it in its place. */
export const depthOf = ({ way, samples }: Pick<Stretch, "way" | "samples">) =>
  // On the lane its track says it, not where it turned in from its place.
  way === "fly" ? AIR_Y : Math.round(middleOf(samples).y);
const middleOf = (samples: readonly Sample[]) => samples[samples.length >> 1];
