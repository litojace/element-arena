// Breaker Wall: the tallest water it raises, cut into stretches that curl at
// both ends, with calm lanes between them.
import type { RaidWave } from "../../../../../packages/shared/src/raid";
import { wallSpans } from "../../ascendant-tidelotl-art";
import { UNDER_PIECES, type Stage } from "../kit/stage";
import {
  COURT,
  dangerEdges,
  roundIslands,
  seen,
  type Span,
  wake,
} from "./wave";

/** What its pictures were painted for: a stretch, and how deep it hits. */
const PAINTED = { long: 250, deep: 90 };
/** The court's whole size across the wall, from which its lanes are cut. */
const ACROSS = { x: 900, y: 1600 };

/** The wall's stretches, inside the court's border. */
export function stretches(wave: RaidWave): Span[] {
  const [from, to] =
    wave.axis === "x" ? [COURT.top, COURT.bottom] : [COURT.left, COURT.right];
  return wallSpans(ACROSS[wave.axis], wave.gaps ?? [], wave.gapWidth ?? 170)
    .map(([a, b]): Span => [Math.max(a, from), Math.min(b, to)])
    .filter(([a, b]) => b - a > 4);
}
export function drawBreaker(stage: Stage, wave: RaidWave) {
  const across = wave.axis === "x",
    way = across ? "side" : wave.dir > 0 ? "near" : "far",
    walls = stretches(wave),
    // (paint/breaker.ts: going up the court it covers most, so Low's is lower.)
    height = stage.low && way === "far" ? "short-" : "",
    piece = `wave-${way}-${height}breaker-${Math.floor(stage.sway * 9) % 3}`,
    [first, last] = seen(stage, across),
    deep = wave.width / PAINTED.deep;
  wake(stage, wave, () => walls);
  for (const [a, b] of walls) {
    if (b < first || a > last) continue;
    const mid = (a + b) / 2,
      long = (b - a) / PAINTED.long;
    stage.put(piece, across ? wave.pos : mid, across ? mid : wave.pos, 0, {
      // As long as its stretch, and always as deep as what hits.
      scale: across ? deep : long,
      tall: across ? long / deep : deep / long,
      flip: across && wave.dir < 0,
      depth: UNDER_PIECES + (across ? mid / 1e7 : 0),
    });
  }
  // A dry island is safe from it, as from the high wave.
  dangerEdges(stage, wave, (at) =>
    walls.flatMap((wall) =>
      roundIslands(wall, at, across, stage.state.raid!.islands ?? []),
    ),
  );
}
