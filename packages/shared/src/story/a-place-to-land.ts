/**
 * Chapter 6's story phase, "A Place to Land" (docs/story/chapter-6.md on
 * claude/story-design, section 8): its numbers, and what the room tells the
 * screen of it (`raid.story.landing`). The room plays it in
 * apps/server/src/story/keepers/a-place-to-land.ts; the screen draws it in
 * apps/client/src/story/keepers/lumiwick-fx.ts.
 */
import { EMBERWING } from "../raid-emberwing.js";
import { SAFE_RING, standsInRing } from "../raid-safe-place.js";

export const A_PLACE_TO_LAND = {
  /** It begins at this share of Lumiwick's health. */
  at: 0.05,
  /** The raid's braziers and their rings: one body in each. */
  rings: EMBERWING.braziers,
  radius: EMBERWING.brazierRadius,
  /** All three held together this long wins it (s). */
  count: 12,
  /** Your ring empty this long loses the go (s). */
  empty: 3,
  /** The braziers' flames sink this long when a go is lost (s). */
  gutter: 0.6,
  /**
   * Lumiwick climbs over the middle of the three (px/s). This is its spot
   * on the floor: drawn high above it, its body fills the gap between the
   * rings and covers none of them.
   */
  hover: { x: 800, y: 660 },
  climb: 260,
  /**
   * A gust down each ring at once, this often once you hold one (s). It
   * pushes as the raid's does, unless you walk into it. Its cones are
   * narrower than the raid's, so no two of them overlap.
   */
  gale: {
    every: 5,
    easedEvery: 7,
    encoreEvery: 4,
    windup: EMBERWING.gust.delay,
    reach: EMBERWING.gust.radius,
    spread: 0.4,
  },
  /**
   * Embers, between two gales: the first `first` s after one, then every
   * `every`, none landing in the last `rest` before the next. `inset` from
   * the ring's middle, on its holder's side: the far side stays clear.
   */
  embers: {
    first: 0.3,
    every: 2,
    rest: 0.4,
    windup: EMBERWING.rain.delay,
    easedWindup: 1.8,
    inset: 42,
    /** Pyranda's ring gets a second one, this far round from the first (radians). */
    extraAt: 2.2,
  },
  /**
   * The count is full: Pyranda steps `step` px out of its ring's middle,
   * toward the middle of the three, and Lumiwick comes down (s) `beside`
   * it (px), at its tail and clear of its name tag on a small phone, and
   * rests a breath.
   */
  middle: { x: 800, y: 460 },
  step: 60,
  beside: 165,
  descent: 4,
  breath: 1,
} as const;

/** What the screen needs of the phase, besides the raid's own state. */
export interface PlaceToLandState {
  /** Who holds each ring, in the rings' order; none until you step into one. */
  holders?: string[];
  /** Which ring is the player's. */
  yours?: number;
  /** The count was full then (room time): Lumiwick is coming down. */
  wonAt?: number;
}

/** Where Lumiwick lands beside `at`: on the side of the terrace's middle. */
export const landingSpot = (at: { x: number; y: number }) => ({
  x:
    at.x +
    (at.x > A_PLACE_TO_LAND.middle.x + 1 ? -1 : 1) * A_PLACE_TO_LAND.beside,
  y: at.y,
});

/** Whether someone stands in ring `i`; `yours` holds as far as its cream line. */
export const inLandingRing = (
  at: { x: number; y: number },
  i: number,
  yours?: number,
) =>
  standsInRing(
    at,
    A_PLACE_TO_LAND.rings[i]!,
    A_PLACE_TO_LAND.radius + (i === yours ? SAFE_RING.yourLanding : 0),
  );
/** The ring someone stands in, or -1. */
export const landingRingAt = (at: { x: number; y: number }, yours?: number) =>
  A_PLACE_TO_LAND.rings.findIndex((_, i) => inLandingRing(at, i, yours));
