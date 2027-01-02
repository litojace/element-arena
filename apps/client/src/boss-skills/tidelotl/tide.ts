// High Tide: the lagoon draws back and holds its breath, then comes in over
// the whole floor, with light moving on it for as long as it stands.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import {
  highTideRise,
  TIDEWYRM,
} from "../../../../../packages/shared/src/raid";
import { clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Landing } from "../kit/landings";
import { type Stage, UNDER_PIECES } from "../kit/stage";
import { bow } from "../kit/round";
import { shoreline } from "./shoreline";
import { onIsland, streaks } from "./water";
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
  wavelets(stage, smooth((floodUntil - stage.time) / 0.5));
}
/** The little waves on it: how wide each may be (px), small ones most. */
const CRESTS = [9, 9, 13, 13, 19],
  /** One to a patch of water this big (px), and how many patches have none. */
  PATCH = 118,
  CALM = 0.38;
/** Small crests scattered over the water, that swell, drift and are gone. */
function wavelets(stage: Stage, show: number) {
  const g = stage.fx.floorSolid,
    // It comes in with the water itself.
    alpha = 0.62 * show * smooth(highTideRise(stage.state.raid!, stage.time));
  for (let i = 0; i * PATCH < 1600; i++)
    for (let j = 0; j * PATCH < 900; j++) {
      const own = i * 31 + j * 57,
        at = stage.sway / 2.6 + hash(own),
        life = at % 1,
        s = own + Math.floor(at) * 13;
      if (hash(s + 1) < (stage.low ? CALM + 0.25 : CALM)) continue;
      const r = CRESTS[Math.floor(hash(s + 2) * CRESTS.length)],
        x = (i + hash(s + 3)) * PATCH + 26 * life,
        y = (j + hash(s + 4)) * PATCH,
        lean = 0.35 * (hash(s + 5) - 0.5);
      if (!wet(x - r, y) || !wet(x + r, y) || !stage.sees(x, y, r, r)) continue;
      if (onIsland(stage, x, y, r + 14)) continue;
      g.lineStyle(1.6 + r * 0.07, 0xf2ffff, alpha * Math.sin(life * Math.PI));
      bow(g, x, y, r, Math.PI * (1.17 + lean), Math.PI * (1.83 + lean));
    }
}
/** A length of the water's edge as painted (px), and how far it spreads. */
const SHORE = { long: 320, deep: 68 },
  /** In how many stretches it is laid, on Low and above it. */
  STRETCHES = { low: 14, full: 18 },
  /** The deepest it is drawn for its length: more, and its foam turns to spikes. */
  DEEPEST = 1.7;

/** The edge of the water as it closes in from all sides. */
function incoming(stage: Stage, u: number, rise: number) {
  const run = easeOut(clamp(rise)),
    left = mix(COURT.left + 10, 560, run),
    top = mix(COURT.top + 10, 330, run),
    tall = stage.low ? 0.54 : 0.9,
    alpha = smooth(u / 0.06) * smooth((1 - u) / 0.5),
    count = stage.low ? STRETCHES.low : STRETCHES.full;
  for (const [i, { x, y, turn, long }] of shoreline(
    800 - left,
    450 - top,
    count,
  ).entries()) {
    if (!stage.sees(x, y, long, SHORE.deep)) continue;
    // A hair longer than its stretch, so two ends never show a gap.
    const scale = (long * 1.04) / SHORE.long;
    stage.put(`shore-${i % 3}`, x, y, 0, {
      // As long as its stretch, as deep as ever.
      ...{ scale, tall: Math.min(tall / scale, DEEPEST), turn, alpha },
      ...{ depth: UNDER_PIECES, clear: true },
    });
  }
}
