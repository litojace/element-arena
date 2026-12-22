// High Tide: the lagoon draws back and holds its breath, then comes in over
// the whole floor, with light moving on it for as long as it stands.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { TIDEWYRM } from "../../../../../packages/shared/src/raid";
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
    return wet(x, y) ? { x, y, way: out, long: 78 } : undefined;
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
}
/** A length of the water's edge as painted (px), and how far it spreads. */
const SHORE = { long: 320, deep: 68 };

/** The edge of the water as it closes in from all four sides. */
function incoming(stage: Stage, u: number) {
  const { x: vx, y: vy, width, height } = stage.fx.scene.cameras.main.worldView,
    near = SHORE.long / 2,
    shown = (x: number, y: number, across: number, down: number) =>
      !width ||
      (x > vx - across &&
        x < vx + width + across &&
        y > vy - down &&
        y < vy + height + down),
    alpha = smooth(u / 0.06) * smooth((1 - u) / 0.5);
  const run = easeOut(clamp(u * 1.1)),
    left = mix(COURT.left + 10, 560, run),
    top = mix(COURT.top + 10, 330, run),
    sides = [
      // Where its middle is, which way it lies, and how long it is.
      { x: 800, y: top, turn: 0, long: 1600 - 2 * left },
      { x: 800, y: 900 - top, turn: Math.PI, long: 1600 - 2 * left },
      { x: left, y: 450, turn: -Math.PI / 2, long: 900 - 2 * top },
      { x: 1600 - left, y: 450, turn: Math.PI / 2, long: 900 - 2 * top },
    ];
  for (const [side, { x, y, turn, long }] of sides.entries()) {
    const lengths = Math.max(1, Math.round(long / SHORE.long)),
      scale = long / (lengths * SHORE.long),
      across = turn % Math.PI === 0;
    for (let i = 0; i < lengths; i++) {
      const along = (i - (lengths - 1) / 2) * SHORE.long * scale,
        px = across ? x + along : x,
        py = across ? y : y + along;
      if (
        !shown(px, py, across ? near : SHORE.deep, across ? SHORE.deep : near)
      )
        continue;
      stage.put(`shore-${side % 3}`, px, py, 0, {
        scale,
        tall: stage.low ? 0.75 : 1,
        turn,
        alpha,
        depth: UNDER_PIECES,
        clear: true,
      });
    }
  }
}
