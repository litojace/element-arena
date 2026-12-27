/** Reel 1's line-up, measured: all 18 together on four steps, as for a class
 * photo. Read by its films, its steps (words.ts) and its picture. */
import type { CharacterId } from "@arena/shared";

/** Who stands on which step, the back one first: next to each other, no two of
 * one colour. */
export const ROWS: CharacterId[][] = [
  ["halcyra", "terradon", "mystowl", "coilemur"],
  ["wombolder", "pangrove", "sunbara", "astrabun", "tidefin"],
  ["shadopus", "lumoth", "duskveil", "glacelle"],
  ["voltkit", "pyranda", "mossloth", "cindrake", "auralynx"],
];
/** The first step's floor, and from each to the next (px): the back row's ears
 * stay under the Reel's line, the front row's feet over the phone's own words. */
export const FLOOR = { first: 768, step: 271 };
/** The middle of each row, and from each champion to the next (px): the outer
 * safe zone, whose right edge is the phone's buttons'. */
export const ACROSS = { middle: 530, apart: 195 };
/** The fighters' scale. */
export const SCALE = 3.1;
/** One champion's film, and where its feet stand in it (rig-film.ts: 0.9). */
export const CELL = { width: 500, height: 610, feet: 0.9 };
/** How long it shows, in beats of the song; row after row, the front one first,
 * is at the best of its win a beat after the last. */
export const PARADE_BEATS = 8;
export const FIRST_BEST = 1;
