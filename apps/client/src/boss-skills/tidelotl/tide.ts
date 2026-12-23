// High Tide: the lagoon draws back and holds its breath, then comes in over
// the whole floor, with light moving on it for as long as it stands.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import {
  highTideRise,
  TIDEWYRM,
} from "../../../../../packages/shared/src/raid";
import { closeIn } from "../kit/edges";
import { clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Landing } from "../kit/landings";
import { type Stage, UNDER_PIECES } from "../kit/stage";
import { streaks } from "./water";
import { COURT } from "./wave";

/** How long the water takes to come in (s). */
export const FLOOD_LIFE = 1.1;

/** Somewhere on screen, for the i-th thing's `round`-th time there. */
function anywhere(stage: Stage, i: number, round: number) {
  const view = stage.fx.scene.cameras.main.worldView,
    s = i * 11 + round * 5,
    box = view?.width ? view : { x: 0, y: 0, width: 1600, height: 900 };
  return {
    x: box.x + hash(s) * box.width,
    y: box.y + hash(s + 1) * box.height,
  };
}
const wet = (x: number, y: number) =>
  x > COURT.left && x < COURT.right && y > COURT.top && y < COURT.bottom;

/** The water runs out toward the edge it will come back from. */
export function tideWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - TIDEWYRM.highTide.delay,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start)),
    // The last quarter it stands still.
    pull = smooth(u / 0.2) * smooth((0.86 - u) / 0.16);
  streaks(stage, stage.low ? 10 : 28, 0.9 * pull, (i, life, round) => {
    const from = anywhere(stage, i, round),
      out = Math.atan2(from.y - 450, (from.x - 800) * 0.56),
      x = from.x + Math.cos(out) * life * 90,
      y = from.y + Math.sin(out) * life * 90;
    // Little waves across the way they run, each bowed toward the edge.
    return wet(x, y)
      ? { x, y, way: out - Math.PI / 2, long: 84, bend: 14 }
      : undefined;
  });
}
/** As it lands: lines of foam run in from every edge. */
export const drawFlood = (stage: Stage, hit: Landing) =>
  incoming(
    stage,
    hit.age / FLOOD_LIFE,
    // It keeps to the water it brings, all in as the server counts it.
    highTideRise(stage.state.raid!, stage.time),
  );
/** Light moves on the water for as long as it stands. */
export function drawTide(stage: Stage) {
  const { floodUntil } = stage.state.raid!;
  if (!floodUntil || floodUntil <= stage.time) return;
  streaks(
    stage,
    stage.low ? 9 : 26,
    0.8 * smooth((floodUntil - stage.time) / 0.5),
    (i, life, round) => {
      const at = anywhere(stage, i, round),
        x = at.x + life * 40;
      return wet(x, at.y)
        ? {
            x,
            y: at.y + 6 * Math.sin(life * 5 + i),
            way: 0.25 * Math.sin(i * 2.1),
            long: 50 + 60 * hash(i),
          }
        : undefined;
    },
    1.7,
  );
  // Little waves between them, no two alike: small ones most, a few big.
  streaks(
    stage,
    stage.low ? 12 : 34,
    0.9 * smooth((floodUntil - stage.time) / 0.5),
    (i, life, round) => {
      const at = anywhere(stage, i + 40, round),
        s = i * 13 + round * 7,
        long = LITTLE[Math.floor(hash(s) ** 1.8 * LITTLE.length)],
        x = at.x + life * 60;
      return wet(x, at.y)
        ? {
            x,
            y: at.y,
            way: Math.PI + 0.3 * (hash(s + 1) - 0.5),
            long,
            bend: long * 0.17,
          }
        : undefined;
    },
    2.3,
  );
}
/** How long the little waves on it are (px). */
const LITTLE = [34, 52, 78];
/** A length of the water's edge as painted (px), and how far it spreads. */
const SHORE = { long: 320, deep: 68 };

/** The edge of the water as it closes in from all four sides. */
function incoming(stage: Stage, u: number, rise: number) {
  const run = easeOut(clamp(rise));
  closeIn(
    stage,
    mix(COURT.left + 10, 560, run),
    mix(COURT.top + 10, 330, run),
    {
      ...SHORE,
      name: (side) => `shore-${side % 3}`,
      look: {
        tall: stage.low ? 0.54 : 0.9,
        alpha: smooth(u / 0.06) * smooth((1 - u) / 0.5),
        depth: UNDER_PIECES,
        clear: true,
      },
    },
  );
}
