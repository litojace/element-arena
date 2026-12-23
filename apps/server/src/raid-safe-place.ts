import { WORLD_ART } from "../../../packages/shared/src/world-art.js";

/**
 * Is a raider in a place that keeps it safe (an island, a pool of light, a
 * brazier's ring)? The rules know a raider by its middle, the player sees it
 * standing on its feet, `WORLD_ART.fighterFeet` lower. Either one inside is
 * enough, so nobody who looks safe from above is hit. Only for places that
 * help: an area that hurts, or a pad that can be the wrong one, keeps the
 * middle alone.
 */
export const standsIn = (
  raider: { x: number; y: number },
  inside: (x: number, y: number) => boolean,
) =>
  inside(raider.x, raider.y) ||
  inside(raider.x, raider.y + WORLD_ART.fighterFeet);

/** The same, for a round place of `radius` px. */
export const standsInRing = (
  raider: { x: number; y: number },
  ring: { x: number; y: number },
  radius: number,
) => standsIn(raider, (x, y) => Math.hypot(x - ring.x, y - ring.y) <= radius);
