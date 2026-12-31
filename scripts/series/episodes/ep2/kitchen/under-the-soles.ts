/** Where the shadow lies of who stands there. A figure's soles are drawn a
 *  little under its foot's line, as from camera A, whatever the lens; from lower
 *  down that is farther out on the ground than the feet are deep, and a shadow
 *  round the foot's line would lie behind them. So it comes so far toward us
 *  that it shows under every sole, and a little before it. */
import { ease } from "../../../engine/time";
import type { Lens, Place } from "./lens";
import { CM } from "./surfaces";

/** In units: the soles under the foot's line, as they are drawn. */
export const SOLES = 0.0235;
/** So far the shadow is to be seen under them, in the picture, in units. */
const BEFORE_THEM = 0.012,
  /** Out to here, of the way to its rim, a shadow is dark enough to be seen. */
  SEEN_TO = 0.8;
/** How high the eye is over the ground there, against how far off. Camera A sees
 *  under the soles as it is; from as low as the other, all of it is to come. */
const SLOPES = { seen: 0.165, low: 0.145 } as const;
/** So many of the picture's pixels to a unit there. From far off nobody misses
 *  the sliver before the soles; from this near all of it is to come, from camera
 *  A's height too. */
const CLOSE = { far: 580, near: 610 } as const;
/** How far before its middle a shadow so deep, in cm, is seen; in units. */
export const seenBefore = (deep: number) => (SEEN_TO * deep) / CM / 2;

/** So far toward the lens, in units; none from camera A's height or higher up,
 *  but near by.
 *  `deep`: the shadow, toward the lens, in cm; `raised`: so much higher than
 *  its foot's line the figure is drawn, in units. */
export function shadowComes(
  { eye, looks, focal }: Lens,
  { x, y, up }: Place,
  deep: number,
  raised = 0,
) {
  const away = looks === "wall" ? eye.y - y : eye.x - x,
    high = eye.up - up;
  // (Level with the ground, or from under it, there is none to see.)
  if (high <= 0) return 0;
  const low = Math.max(0, SOLES - raised),
    soles = (low * away) / (high + low),
    before = (BEFORE_THEM * away) / high;
  return (
    Math.max(0, soles + before - seenBefore(deep)) *
    Math.max(
      ease(-high / away, -SLOPES.seen, -SLOPES.low),
      ease(focal / away, CLOSE.far, CLOSE.near),
    )
  );
}
export const underItsSoles = (
  lens: Lens,
  at: Place,
  deep: number,
  raised?: number,
): Place => {
  const by = shadowComes(lens, at, deep, raised);
  return lens.looks === "wall"
    ? { ...at, y: at.y + by }
    : { ...at, x: at.x + by };
};
