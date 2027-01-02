// Grasping Hands: a mitt of ink rises out of every dark tile, holds itself up
// for a beat, and slaps down.
import {
  GLOOMSHADE,
  handsTileDark,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { INK } from "./palette";

export const HANDS_LIFE = 0.95;
/** The pictures of a mitt: those that rise, then those that slap and melt. */
const RISING = 4;
/** When each of the last four shows, after the slap starts (s). */
const SLAPS = [0, 0.05, 0.24, 0.46];
/** How far below the middle of its tile a mitt stands (px). */
const DOWN = 30;
/** How far a slapped mitt spreads, toward the edges of the tile it hits. */
const SPREADS = 1.03;
/** How fast mitts go down and up when the board turns over (s). */
const TURNS = 0.22;
/** How fast the board comes up when the hands are called (s). */
const BOARD_COMES = 0.18;

const { cols, rows } = GLOOMSHADE.hands,
  WIDE = 1600 / cols,
  DEEP = 900 / rows;
/** The tiles on screen that are dark. */
function* darkTiles(stage: Stage, parity: number) {
  for (let c = 0; c < cols; c++)
    for (let r = 0; r < rows; r++) {
      const x = (c + 0.5) * WIDE,
        y = (r + 0.5) * DEEP;
      if (
        handsTileDark(x, y, parity) &&
        stage.sees(x, y, WIDE / 2, DEEP / 2 + 30)
      )
        yield { x, y, seed: c * 31 + r * 7 };
    }
}
/** Which tiles grab in the end: the board may turn over once. */
const grabs = (w: RaidWarning) =>
  w.shiftAt === undefined ? (w.parity ?? 0) : 1 - (w.parity ?? 0);

function mitt(
  stage: Stage,
  tile: { x: number; y: number; seed: number },
  picture: number,
  alpha: number,
  { tall = 1, wide = 1 } = {},
) {
  if (alpha > 0.01)
    stage.put(`mitt-${picture}`, tile.x, tile.y + DOWN, 0, {
      scale: ((stage.low ? 0.6 : 0.77) + 0.08 * hash(tile.seed)) * wide,
      tall,
      flip: hash(tile.seed + 1) > 0.5,
      alpha,
    });
}
const callAt = (w: RaidWarning) => w.startedAt ?? w.at - GLOOMSHADE.hands.delay;
/**
 * How much of the board's marked tiles shows, 0..1: the calm yard has no
 * board, so it fades in as the hands are called, quickly, as it says where
 * to stand.
 */
export const handsBoardShown = (w: RaidWarning, time: number) =>
  smooth((time - callAt(w)) / BOARD_COMES);

export function handsWarning(stage: Stage, w: RaidWarning) {
  const start = callAt(w),
    shift = w.shiftAt ?? Infinity,
    up = (from: number) =>
      clamp((stage.time - from) / Math.max(0.1, (w.at - from) * 0.8)),
    rise = (parity: number, u: number, left: number) => {
      for (const tile of darkTiles(stage, parity)) {
        // Never quite together, and never quite still.
        const own = clamp(u * 1.15 - 0.15 * hash(tile.seed + 2)),
          sway = 1 + 0.03 * Math.sin(stage.sway * 5 + tile.seed);
        mitt(
          stage,
          tile,
          Math.min(RISING - 1, Math.floor(own * RISING)),
          smooth(own * 7) * left,
          { tall: sway },
        );
      }
    };
  // (The board turns over when the fight says so, held still or not.)
  const now = stage.state.time;
  if (now < shift) return rise(w.parity ?? 0, up(start), 1);
  // The old ones sink away as the new ones come up.
  const gone = (now - shift) / TURNS;
  if (gone < 1) rise(w.parity ?? 0, up(start) * (1 - gone), 1 - smooth(gone));
  rise(grabs(w), up(shift), 1);
}
export function drawHands(stage: Stage, { age, warning }: Landing) {
  if (!warning) return;
  let picture = SLAPS.length - 1;
  while (picture > 0 && age < SLAPS[picture]) picture--;
  const left = 1 - smooth((age - 0.55) / 0.36),
    // (Low keeps them small: they are its whole cost.)
    wide = stage.low ? 1 : mix(1, SPREADS, easeOut(age / 0.1)),
    flash = smooth(age / 0.04) * (1 - smooth((age - 0.06) / 0.55));
  for (const tile of darkTiles(stage, grabs(warning))) {
    // The whole tile goes dark under the slap: that is what it hits, and it
    // lifts from there.
    if (flash > 0.01)
      stage.fx.floorSolid
        .fillStyle(INK.body[0], 0.6 * flash)
        .fillRect(
          tile.x - WIDE / 2 + 3,
          tile.y - DEEP / 2 + 3,
          WIDE - 6,
          DEEP - 6,
        );
    mitt(stage, tile, RISING + picture, left, { wide });
  }
}
