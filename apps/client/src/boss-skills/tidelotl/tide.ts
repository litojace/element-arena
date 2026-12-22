// High Tide: the lagoon draws back and holds its breath, then comes in over
// the whole floor, with light moving on it for as long as it stands.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { TIDEWYRM } from "../../../../../packages/shared/src/raid";
import { clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Landing } from "../kit/landings";
import type { Stage } from "../kit/stage";
import { streaks } from "./water";
import { COURT } from "./wave";

const FOAM = 0xf2ffff,
  DEEP = 0x0b4a63;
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
  streaks(stage, stage.low ? 14 : 40, 0.9 * pull, (i, life, round) => {
    const from = anywhere(stage, i, round),
      out = Math.atan2(from.y - 450, (from.x - 800) * 0.56),
      x = from.x + Math.cos(out) * life * 90,
      y = from.y + Math.sin(out) * life * 90;
    return wet(x, y) ? { x, y, way: out, long: 46 } : undefined;
  });
}
/** As it lands: lines of foam run in from every edge. */
export const drawFlood = (stage: Stage, hit: Landing) =>
  incoming(stage, hit.age / FLOOD_LIFE);
/** Light moves on the water for as long as it stands. */
export function drawTide(stage: Stage) {
  const { floodUntil } = stage.state.raid!;
  if (!floodUntil || floodUntil <= stage.time) return;
  streaks(
    stage,
    stage.low ? 12 : 38,
    0.8 * smooth((floodUntil - stage.time) / 0.5),
    (i, life, round) => {
      const at = anywhere(stage, i, round),
        x = at.x + life * 40;
      return wet(x, at.y)
        ? {
            x,
            y: at.y + 6 * Math.sin(life * 5 + i),
            way: 0.25 * Math.sin(i * 2.1),
            long: 30 + 44 * hash(i),
          }
        : undefined;
    },
    1.7,
  );
}
/** Foam along the front of the water as it closes in from all four sides. */
function incoming(stage: Stage, u: number) {
  const g = stage.fx.floorSolid,
    { x: vx, y: vy, width, height } = stage.fx.scene.cameras.main.worldView,
    shown = (x: number, y: number) =>
      !width ||
      (x > vx - 20 &&
        x < vx + width + 20 &&
        y > vy - 20 &&
        y < vy + height + 20),
    gap = stage.low ? 17 : 8,
    alpha = 0.95 * smooth((1 - u) / 0.45);
  const fleck = (x: number, y: number, size: number, show: number) => {
    if (!shown(x, y)) return;
    g.fillStyle(DEEP, 0.3 * alpha * show)
      .fillCircle(x, y + 2, size)
      .fillStyle(FOAM, alpha * show)
      .fillCircle(x, y, size);
  };
  // A second, thinner line follows the first.
  for (let k = 0; k < (stage.low ? 1 : 2); k++) {
    const run = easeOut(clamp(u * 1.1 - k * 0.16));
    if (run <= 0) continue;
    const x = mix(COURT.left, 600, run),
      y = mix(COURT.top, 340, run),
      bow = (at: number) =>
        (13 * Math.sin(at * 0.017 + k) + 6 * Math.sin(at * 0.051 + 2)) * run;
    for (const [from, to, place] of [
      [x, 1600 - x, (s: number, off: number) => [s, y + bow(s) - off]],
      [x, 1600 - x, (s: number, off: number) => [s, 900 - y + bow(s) + off]],
      [y, 900 - y, (s: number, off: number) => [x + bow(s) - off, s]],
      [y, 900 - y, (s: number, off: number) => [1600 - x + bow(s) + off, s]],
    ] as const)
      for (let s = from, i = 0; s < to; s += gap, i++) {
        const h = hash(i * 7 + k * 31),
          h2 = hash(i * 3 + 5),
          [px, py] = place(s, 15 * h2 * h2);
        fleck(
          px,
          py,
          (2 + 8 * h * h) * (1 - 0.4 * u) * (1 - 0.35 * k),
          1 - 0.5 * h2,
        );
      }
  }
}
