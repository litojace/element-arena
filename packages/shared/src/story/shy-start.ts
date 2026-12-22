/**
 * The first seconds of "Shh" (docs/story/finale.md, section 7): the room
 * opens with only Fawnfare in it, and you. Walk towards it and it backs
 * away, hooves over its mouth, as fast as you come, its light going down;
 * stand still and it comes to you. Its numbers and what a room tells the
 * game about it; how it behaves is the server's
 * (apps/server/src/story/shy/shy-start.ts).
 */
export const SHY_START = {
  /** It waits in the middle, and you come in below it. */
  start: { x: 800, y: 440 },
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
  /** The first wave comes once it has come to you, or by now (s). */
  most: 8,
  /** Its light: gone after walking at it this far (px), back in this long (s). */
  light: { spent: 380, back: 1.1, least: 0.12 },
} as const;

/**
 * `hush` it sits, hooves over its mouth; `back` it backs away from you;
 * `peek` one hoof comes down; `come` it walks to you; `heel` it is yours to
 * look after, and the stage goes on.
 */
export type ShyStep = "hush" | "back" | "peek" | "come" | "heel";

/** The first seconds as every snapshot tells them (StorySnapshot.shy). */
export interface ShySnapshot {
  step: ShyStep;
  /** The room's time the step began. */
  since: number;
  /** How bright its light is: 1 full, `light.least` at its dimmest. */
  light: number;
}
