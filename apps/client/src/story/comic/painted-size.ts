/**
 * How many pixels each figure of a comic is painted from: as many as the
 * biggest it stands in any panel fills. A crowd of eighteen a quarter of
 * the panel's height tall, all painted for a close-up, took the finale's
 * scenes several times longer to open (docs/story-comics.md, "Quick to
 * open").
 */
import { shortestOf } from "./cast";
import type { PoseOrder } from "./comic-actors";
import { cameraOf } from "./comic-timing";
import type { ComicActor, ComicPanel } from "./comic-types";

/** The least a figure is painted from, px a rig unit. */
const LEAST = 2;
/** No figure is shorter, in rig units (the newcomer, seated, is 52), but one
 *  that says so (Guest.shortest): the most one is blown up to stand as tall
 *  as its panel says. */
const SHORTEST = 50;

/** How tall `actor` stands in `panel` at its biggest: 1 is as the panel. */
export function closestIn(panel: ComicPanel, actor: ComicActor) {
  const { from, to } = cameraOf(panel);
  return (
    (actor.spot.height / 100) *
    Math.max(from.zoom, to.zoom) *
    Math.max(1, actor.looms?.from ?? 1)
  );
}

/**
 * Px a rig unit each figure is painted at, by who it is. `full`: what one
 * 100 rig units tall that fills the panel needs on this screen
 * (sharpness.ts comicZoom), the most any gets. One whose size nobody says gets it all.
 */
export function paintedSizes(orders: readonly PoseOrder[], full: number) {
  const tallest = new Map<string, number>();
  for (const { who, tall = Infinity } of orders)
    tallest.set(who, Math.max(tallest.get(who) ?? 0, tall));
  return new Map(
    [...tallest].map(([who, tall]) => {
      const need = (full * tall * 100) / (shortestOf(who) ?? SHORTEST);
      // (Whole: a cell starts on a whole pixel, and sizes share sheets.)
      return [who, Math.min(full, Math.max(LEAST, Math.ceil(need)))] as const;
    }),
  );
}
