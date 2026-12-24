// The lagoon thrown outward from Tidelotl: a low wall of water, thick toward
// us, that runs out, tears and leaves a line of foam (paint/surge.ts).
import { clamp, easeOut, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { SURGE_MOMENTS, surgeFoot } from "./surge-run";
import { foamRing, momentOf } from "./water";

/** Its size: a Low phone's is a smaller one. */
const SIZE = { full: 0.94, low: 0.7 };
/** The wall itself is over by this share of the time; its foam runs on. */
const WALL = 0.72;

export function drawSurge(
  stage: Stage,
  from: { x: number; y: number; seed: number },
  /** Its life so far, 0 to 1. */
  u: number,
  /** How far its foam runs (px). */
  reach: number,
  /** How big it is next to the one it throws as it grows angrier. */
  share = 1,
) {
  if (u <= 0 || u >= 1) return;
  const { x, y, seed } = from,
    size = share * (stage.low ? SIZE.low : SIZE.full),
    wall = u / WALL,
    n = SURGE_MOMENTS.length;
  if (wall < 1) {
    const i = momentOf(SURGE_MOMENTS, wall),
      look = {
        // Between two pictures it goes on running outward.
        scale: (size * surgeFoot(wall)) / surgeFoot(SURGE_MOMENTS[i]),
        alpha: smooth(wall / 0.05) * smooth((1 - wall) / 0.22),
      };
    // In two halves, its far side and its near one: Tidelotl is between them.
    stage.put(`surge-${i}`, x, y, 0, { ...look, depth: stage.behindBoss() });
    stage.put(`surge-${n + i}`, x, y, 0, {
      ...look,
      depth: stage.beforeBoss(),
    });
  }
  foamRing(
    stage,
    x,
    y,
    Math.max(size * surgeFoot(clamp(wall)), mix(60, reach, easeOut(u))),
    11,
    0.9 * smooth((u - 0.3) / 0.25) * smooth((1 - u) / 0.4),
    clamp(u * 1.1 - 0.2),
    seed,
  );
}
