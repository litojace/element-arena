/**
 * How each small Keeper gets about, by nature (docs/den-keepers.md, "Who can
 * be where"). Data only: paths.ts lays out a trip in these ways,
 * ../puppet.ts plays it.
 */
import type { BodyId } from "../who";
import { turnMs } from "./swaps";

/** One way of moving; a trip is a list of legs, each in one way. */
export type Way =
  | "walk" // on its legs, along the floor
  | "step" // up onto a low top, or down from it
  | "mount" // from the floor onto the wall, or off it: it turns where it is
  | "crawl" // the snail along the floor, side on
  | "flow" // ink as a puddle along the floor
  | "seep" // ink as a stain on a wall
  | "hide" // ink behind a curtain, out of sight
  | "fly"
  | "bounce" // the water bubble, in hops
  | "scoot"; // the tub, sloshing along

/** Den units a second. */
export const SPEED: Record<BodyId, Partial<Record<Way, number>>> = {
  grumblecrag: { walk: 48, step: 48 },
  tidewyrm: { bounce: 46, scoot: 34 },
  gloomshade: { flow: 74, seep: 58, hide: 70 },
  somnara: { walk: 32, step: 32, scoot: 24 },
  prismatail: { crawl: 24 },
  emberwing: { fly: 64 },
  fizz: { fly: 104 },
  crackle: { fly: 52 },
};
/** Friends came in, and it is behind them: so many times that. */
export const HASTE = 1.5;
/** The way each goes along the floor, or through the air. */
export const ALONG: Record<BodyId, Way> = {
  grumblecrag: "walk",
  tidewyrm: "bounce",
  gloomshade: "flow",
  somnara: "walk",
  prismatail: "crawl",
  emberwing: "fly",
  fizz: "fly",
  crackle: "fly",
};
/** The way of whoever can go up a wall. */
export const UP: Partial<Record<BodyId, Way>> = {
  gloomshade: "seep",
};
/**
 * How far one round of its legs, its foot or a hop carries it. A walk's is
 * twice what a hoof sweeps on the ground in its painted strip
 * (paint/going.ts), so the hoof stays where it was set down.
 */
export const STRIDE = {
  walk: { grumblecrag: 31, somnara: 27 } as Partial<Record<BodyId, number>>,
  crawl: 18,
  bounce: 62,
} as const;
/** What hangs from a flier, and how far back it swings at full speed. */
export const TRAILS: Partial<
  Record<BodyId, readonly { part: string; deg: number }[]>
> = {
  emberwing: [
    { part: "ribbon-near", deg: 16 },
    { part: "wick", deg: 30 },
  ],
  fizz: [{ part: "legs", deg: 24 }],
  crackle: [{ part: "legs", deg: 16 }],
};
/** To turn round and look the other way, ms (../puppet.ts). */
export const turnsIn = (id: BodyId) => turnMs(id === "prismatail");
