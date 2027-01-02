/**
 * Lightning in a comic's sky: each bolt is a picture of its own that flares,
 * twice and quickly, then goes dark for seconds (themes/poster/
 * story-storm.css). On Low graphics and with Reduce motion it stands lit, as
 * a drawing of a bolt does.
 */
import type { ScenePiece } from "./backdrop";

/** When a bolt strikes: first at `at` ms, then every `every` ms. */
export interface Strikes {
  at: number;
  every: number;
}

/** One round of a storm, ms: each of its bolts strikes once in it. */
export const STORM_ROUND = 7000;
/** The storm's first strike: soon, so that every page sees one. */
const FIRST = 500;

/** The bolts of one sky, striking by turns, evenly through the round. */
export const byTurns = (bolts: readonly ScenePiece[]): ScenePiece[] =>
  bolts.map((bolt, i) => ({
    ...bolt,
    strikes: {
      at: FIRST + (i * STORM_ROUND) / bolts.length,
      every: STORM_ROUND,
    },
  }));
