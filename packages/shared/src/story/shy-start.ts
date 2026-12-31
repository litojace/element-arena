/**
 * The first seconds of "Shh" (docs/story/finale.md, section 7): the room
 * opens with only Fawnfare in it, and you. Walk towards it and it backs
 * away, hooves over its mouth, as fast as you come, its light going down;
 * a cast makes it hop back; stand still and it comes to you, the two of you
 * look at each other, and the first wave comes. Its numbers and what a room tells the
 * game about it; how it behaves is the server's
 * (apps/server/src/story/shy/shy-start.ts).
 */
export const SHY_START = {
  /**
   * It waits near the middle, and you come in below it: just right of the
   * rune ring's middle, where the stage's standing stones (the Spire court
   * "gates") leave a clear way up the whole floor, and room beside you for
   * all of it on either side.
   */
  start: { x: 862, y: 440 },
  apart: 270,
  /** You walk towards it from this speed on (px/s): a drift doesn't scare it. */
  notice: 25,
  /** You hold still under this speed (px/s). */
  still: 12,
  /** How long you hold still before it looks up (s). */
  wait: 1,
  /** It looks up, one hoof down, this long before it dares to come (s). */
  peek: 0.7,
  /** Its walk to you (px/s), and where it stops: your heel (px). */
  walk: 150,
  heel: 62,
  /** It comes round your name plate (walk-beside.ts). */
  swing: 0.35,
  /** A cast before it trusts you startles it: one hop back (px, s). */
  hop: { back: 80, seconds: 0.34 },
  /** By now (s) it comes to you whatever you do, at `hurry` (px/s). */
  most: 8,
  hurry: 330,
  /** It has come to you by now (s), or is taken as come where it is. */
  latest: 13,
  /** The two of you look at each other this long, the camera close (s). */
  look: 1,
  /** Then the camera goes back out in this long, and the first wave comes (s). */
  out: 1.35,
  /** Its light: gone after walking at it this far (px), back in this long (s). */
  light: { spent: 380, back: 1.1, least: 0.12, startled: 0.25 },
} as const;

/**
 * `hush` it sits, hooves over its mouth; `back` it backs away from you;
 * `peek` one hoof comes down; `come` it walks to you; `look` it has come, and
 * you look at each other; from then on it is yours to look after: `heel` it
 * stands beside you, `follow` it walks to keep there.
 */
export type ShyStep =
  "hush" | "back" | "peek" | "come" | "look" | "heel" | "follow";
/** The two of you are together, and the camera goes back out. */
export const shyTogether = (step: ShyStep) =>
  step === "heel" || step === "follow";

/** The first seconds as every snapshot tells them (StorySnapshot.shy). */
export interface ShySnapshot {
  step: ShyStep;
  /** The room's time the step began. */
  since: number;
  /** The room's time the two of you were together from, once you are. */
  togetherAt?: number;
  /** How bright its light is: 1 full, `light.least` at its dimmest. */
  light: number;
}
