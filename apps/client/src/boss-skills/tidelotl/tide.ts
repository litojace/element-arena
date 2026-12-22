// High Tide: the lagoon draws back and holds its breath, then comes in over
// the whole floor, with light moving on it for as long as it stands.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { TIDEWYRM } from "../../../../../packages/shared/src/raid";
import { clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { streaks } from "./water";
import { COURT } from "./wave";

const FOAM = 0xf2ffff;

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
  streaks(stage, stage.low ? 12 : 34, 0.7 * pull, (i, life, round) => {
    const from = anywhere(stage, i, round),
      out = Math.atan2(from.y - 450, (from.x - 800) * 0.56),
      x = from.x + Math.cos(out) * life * 90,
      y = from.y + Math.sin(out) * life * 90;
    return wet(x, y) ? { x, y, way: out, long: 34 } : undefined;
  });
}
/** Lines of foam run in from every edge as it rises, then light rides it. */
export function drawTide(stage: Stage) {
  const { floodUntil } = stage.state.raid!;
  if (!floodUntil || floodUntil <= stage.time) return;
  const age = stage.time - (floodUntil - TIDEWYRM.highTide.seconds),
    left = smooth((floodUntil - stage.time) / 0.5);
  if (age < 0.9) incoming(stage, age / 0.9);
  streaks(
    stage,
    stage.low ? 9 : 26,
    0.5 * smooth(age / 0.6) * left,
    (i, life, round) => {
      const at = anywhere(stage, i, round),
        x = at.x + life * 40;
      return wet(x, at.y)
        ? {
            x,
            y: at.y + 6 * Math.sin(life * 5 + i),
            way: 0.25 * Math.sin(i * 2.1),
            long: 26 + 26 * hash(i),
          }
        : undefined;
    },
    1.7,
  );
}
function incoming(stage: Stage, u: number) {
  const g = stage.fx.floorSolid,
    gap = stage.low ? 30 : 15,
    alpha = 0.9 * smooth((1 - u) / 0.5);
  // Three lines, one behind another, that slow as they near the middle.
  for (let k = 0; k < (stage.low ? 1 : 3); k++) {
    const run = easeOut(clamp(u * 1.15 - k * 0.12));
    if (run <= 0) continue;
    const x = mix(COURT.left, 560, run),
      y = mix(COURT.top, 330, run),
      row = (
        from: number,
        to: number,
        put: (at: number, h: number) => void,
      ) => {
        for (let s = from, i = 0; s < to; s += gap, i++)
          put(s, hash(i * 7 + k * 31));
      };
    const fleck = (px: number, py: number, h: number) =>
      g
        .fillStyle(FOAM, alpha * (0.35 + 0.65 * h) * (1 - k * 0.25))
        .fillCircle(px, py, (2 + 6.5 * h * h) * (1 - 0.35 * u));
    const wave = (at: number) => 9 * Math.sin(at * 0.023 + k) * (0.4 + run);
    row(x, 1600 - x, (s, h) => {
      fleck(s, y + wave(s) - h * 9, h);
      fleck(s, 900 - y + wave(s + 90) + h * 9, h);
    });
    row(y, 900 - y, (s, h) => {
      fleck(x + wave(s) - h * 9, s, h);
      fleck(1600 - x + wave(s + 90) + h * 9, s, h);
    });
  }
}
