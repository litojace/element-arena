/**
 * The pop a speech bubble comes in with (owner, 31 Dec: "Có tiếng bong bóng
 * nhưng rõ hơn xíu"): heard over the place behind it, and out of the way of
 * everything else the page plays (docs/story-audio/direction.md).
 */
import type { ComicPanel } from "./comic-types";
import { COMIC_CUES, type ComicCue } from "./cues";

/** How much louder than its own level a bubble's pop plays: 3.5 dB. */
export const BUBBLE_POP = 1.5;
/** A bubble this near a sound of the page comes in without its pop (ms). */
export const POP_APART_MS = 400;
/** Bubbles in quick turns don't chatter: one pop in this long (ms). */
export const POP_EVERY_MS = 1000;

/**
 * When a panel's bubbles pop (ms). Each gives way to the page's `own` sounds
 * (when, which), and to a note of the plot until it has rung out.
 */
export function bubblePops(
  panel: ComicPanel,
  own: readonly (readonly [at: number, cue: ComicCue])[],
): number[] {
  const covers = (pop: number) =>
    own.some(
      ([at, cue]) =>
        pop > at - POP_APART_MS &&
        pop < at + Math.max(POP_APART_MS, COMIC_CUES[cue].clear ?? 0),
    );
  const pops: number[] = [];
  const bubbles = (panel.bubbles ?? []).map((bubble) => bubble.at ?? 0);
  for (const at of bubbles.sort((a, b) => a - b))
    if (!covers(at) && at - (pops.at(-1) ?? -Infinity) >= POP_EVERY_MS)
      pops.push(at);
  return pops;
}
