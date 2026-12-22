/**
 * How each small Keeper gets about, by nature (docs/den-keepers.md, "Who can
 * be where"). Data only: paths.ts lays out a trip in these ways,
 * journey.ts plays it.
 */
import type { RaidBossId } from "../../../../../../packages/shared/src/raid-roster";

/** One way of moving; a trip is a list of legs, each in one way. */
export type Way =
  | "walk" // on its legs, along the floor
  | "step" // up onto a low top, or down from it
  | "mount" // from the floor onto the wall, or off it: it turns where it is
  | "crawl" // the snail along the floor or a top, side on
  | "climb" // the snail on a wall or glass, seen from above
  | "flow" // ink as a puddle along the floor
  | "seep" // ink as a stain on a wall
  | "hide" // ink behind a curtain, out of sight
  | "fly"
  | "bounce" // the water bubble, in hops
  | "scoot"; // the tub, sloshing along

/** Den units a second. */
export const SPEED: Record<RaidBossId, Partial<Record<Way, number>>> = {
  grumblecrag: { walk: 48, step: 48 },
  tidewyrm: { bounce: 46, scoot: 34 },
  gloomshade: { flow: 74, seep: 58, hide: 70 },
  somnara: { walk: 32, step: 32 },
  prismatail: { crawl: 21, climb: 19 },
  emberwing: { fly: 42 },
  "storm-twins": { fly: 92 },
};
/** The way each goes along the floor, or through the air. */
export const ALONG: Record<RaidBossId, Way> = {
  grumblecrag: "walk",
  tidewyrm: "bounce",
  gloomshade: "flow",
  somnara: "walk",
  prismatail: "crawl",
  emberwing: "fly",
  "storm-twins": "fly",
};
/** The way the two who can go up a wall. */
export const UP: Partial<Record<RaidBossId, Way>> = {
  gloomshade: "seep",
  prismatail: "climb",
};
/**
 * How far one round of its legs, its foot or a hop carries it. A walk's is
 * twice what a hoof sweeps on the ground in its painted strip
 * (paint/going.ts), so the hoof stays where it was set down.
 */
export const STRIDE = {
  walk: { grumblecrag: 31, somnara: 27 } as Partial<Record<RaidBossId, number>>,
  crawl: 18,
  climb: 15,
  bounce: 62,
} as const;
