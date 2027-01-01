import type { RaidState } from "./raid.js";
import { WORLD_ART } from "./world-art.js";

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

/**
 * How far past a safe place's own radius its ring is drawn, to the outer edge
 * of the line (px). A raider on that line looks safe, so it is: the rules
 * reach as far, and the drawings put their line there by this same number.
 */
export const SAFE_RING = {
  /** The gold ring, then the surf, round Tidelotl's islands in High Tide. */
  highTide: 12,
  /** The ring round the flame a Snuffing Gale blows at. */
  heldFlame: 12.5,
  /** The gold ring round each brazier of a Bound Wicks. */
  boundWick: 8,
  /** The line round the Storm Twins' polarity dock. */
  polarityPad: 5,
  /** The cream line round your ring in chapter 6, "A Place to Land". */
  yourLanding: 13,
} as const;
/** Where the middle of a line `width` px wide goes, for its outer edge at `edge`. */
export const ringLine = (edge: number, width: number) => edge - width / 2;

type Ringed = Pick<RaidState, "warnings">;
/** How far past its own edge an island holds a raider just now. */
export const islandReach = (
  raid: Ringed & Pick<RaidState, "floodUntil">,
  time: number,
) =>
  (raid.floodUntil ?? 0) > time ||
  raid.warnings.some((w) => w.kind === "hightide")
    ? SAFE_RING.highTide
    : 0;
/** The same for brazier `index`'s ring, by what is drawn round it just now. */
export const brazierReach = ({ warnings }: Ringed, index: number) =>
  Math.max(
    0,
    ...warnings.map((w) =>
      w.kind === "snuff-gale" && w.brazier === index
        ? SAFE_RING.heldFlame
        : w.kind === "bound-wicks" && w.braziers?.includes(index)
          ? SAFE_RING.boundWick
          : 0,
    ),
  );
