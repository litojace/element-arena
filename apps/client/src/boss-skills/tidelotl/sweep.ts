// The tail sweep as a strand ends: a low ring of water swept once round it.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { foamRing, momentOf, streaks } from "./water";

export const SWEEP_LIFE = 1.2;
/** How far the ring gets in its pictures (px), and the moments they show. */
const REACH = 127,
  MOMENTS = [0.1, 0.28, 0.48, 0.7, 0.9],
  RUNS = 0.62;

/** The water starts to go round with its tail. */
export function sweepWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start));
  streaks(
    stage,
    stage.low ? 6 : 14,
    0.8 * smooth(u),
    (i, life) => {
      const a = i * 2.4 + stage.sway * (1 + 3 * u) + life,
        r = w.radius * (0.72 + 0.2 * ((i * 0.37) % 1));
      return {
        x: w.x + Math.cos(a) * r,
        y: w.y + Math.sin(a) * r,
        way: a + Math.PI / 2,
        long: 22 + 14 * u,
      };
    },
    0.6,
  );
}
/** The ring in its pictures, its edge `radius` out when it is whole. */
export function drawSwash(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  u: number,
  alpha: number,
) {
  if (u >= 1 || alpha <= 0.01) return;
  const i = momentOf(MOMENTS, u);
  stage.put(`swash-${i}`, x, y, 0, {
    scale: (radius / REACH) * (1 + (u - MOMENTS[i]) * (u < 0.5 ? 0.5 : 0.08)),
    alpha: alpha * smooth((1 - u) / 0.25),
    depth: stage.behindBoss(),
  });
}
export function drawSweep(stage: Stage, hit: Landing) {
  const { cast, age } = hit,
    left = leftOf(age, clearsAt(hit, stage.state)),
    gone = clamp((age - 0.3) / (SWEEP_LIFE - 0.3));
  drawSwash(stage, cast.x, cast.y, cast.radius, age / RUNS, left);
  foamRing(
    stage,
    cast.x,
    cast.y,
    cast.radius - 4,
    9,
    smooth((age - 0.12) / 0.15) * smooth((1 - gone) / 0.6) * left,
    gone * 1.3,
    cast.id * 13,
  );
}
