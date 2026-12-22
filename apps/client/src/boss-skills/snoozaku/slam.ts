// Trunk Slam: a trunk of cloud rears up out of its own, holds, and is
// slapped flat along the lane like a pillow. Its down is still coming down
// when the next one lands.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawDown, drawPoof, drawPuff } from "./clouds";
import { DREAM } from "./palette";

export const SLAM_LIFE = 1.4;
/** The share of its warning when it starts to come down. */
const FALLS = 0.92;
/** How far up it stands (radians), and its length then (a share of the lane's). */
const REARED = 1.12,
  SHORT = 0.62;

interface Lane {
  x: number;
  y: number;
  tx: number;
  ty: number;
  radius: number;
}
/** The trunk, bead by bead: `fallen` 0 stands, 1 lies along its lane. */
function trunk(
  stage: Stage,
  lane: Lane,
  grown: number,
  fallen: number,
  look: { alpha: number; flat: number },
  seed: number,
) {
  const count = stage.low ? 7 : 11,
    long = Math.hypot(lane.tx - lane.x, lane.ty - lane.y),
    lean =
      REARED * (1 - fallen) + 0.05 * Math.sin(stage.sway * 9) * (1 - fallen),
    reach = mix(SHORT, 1, fallen) * grown;
  for (let i = 0; i < count; i++) {
    const s = i / (count - 1),
      // Its end curls back over as it stands.
      bend = lean + (1 - fallen) * 0.75 * (s - 0.35),
      along = s * reach * (Math.cos(bend) * (1 - fallen) + fallen),
      up = Math.max(0, s * reach * long * Math.sin(bend) * (1 - fallen)),
      wide = mix(1.02, 0.86, s) + (s > 0.97 ? 0.2 : 0);
    drawPuff(
      stage,
      mix(lane.x, lane.tx, along),
      mix(lane.y, lane.ty, along) + 10,
      up + 12 * (1 - fallen) * (1 - s),
      seed + i * 3,
      {
        scale:
          ((lane.radius * wide) / 38) *
          mix(0.72, 1, fallen) *
          (1 + look.flat * 0.12) *
          smooth(grown * 1.6 - s * 0.5),
        tall: 1 - 0.42 * look.flat,
        alpha: look.alpha,
      },
    );
  }
}
export function slamWarning(stage: Stage, w: RaidWarning) {
  const p = stage.progress(w),
    down = clamp((p - FALLS) / (1 - FALLS));
  trunk(
    stage,
    w,
    easeOut((p - 0.08) / 0.55),
    down ** 2,
    { alpha: smooth((p - 0.06) / 0.14), flat: 0 },
    w.id,
  );
}
/** The lane itself, all of it and no more, white as it is struck. */
function struck({ fx }: Stage, c: Lane, alpha: number) {
  if (alpha <= 0.01) return;
  const long = Math.hypot(c.tx - c.x, c.ty - c.y) || 1,
    nx = (-(c.ty - c.y) / long) * c.radius,
    ny = ((c.tx - c.x) / long) * c.radius;
  fx.floorSolid
    .fillStyle(DREAM.cloud[2], 0.85 * alpha)
    .fillPoints(
      [
        { x: c.x + nx, y: c.y + ny },
        { x: c.tx + nx, y: c.ty + ny },
        { x: c.tx - nx, y: c.ty - ny },
        { x: c.x - nx, y: c.y - ny },
      ],
      true,
    )
    .fillCircle(c.x, c.y, c.radius)
    .fillCircle(c.tx, c.ty, c.radius);
}
export function drawSlam(stage: Stage, hit: Landing) {
  const { cast: c, age } = hit,
    left = leftOf(age, clearsAt(hit, stage.state)),
    lies = 1 - smooth((age - 0.16) / 0.22);
  struck(stage, c, 1 - smooth((age - 0.05) / 0.35));
  if (lies > 0.01)
    trunk(stage, c, 1, 1, { alpha: lies, flat: Math.min(1, age / 0.06) }, c.id);
  // It bursts from the root to the tip.
  const bursts = stage.low ? 1 : 2;
  for (let i = 0; i < bursts; i++) {
    const s = (i + 0.5) / bursts,
      x = mix(c.x, c.tx, s),
      y = mix(c.y, c.ty, s);
    drawPoof(
      stage,
      x,
      y,
      c.radius * (stage.low ? 0.6 : 1.02),
      (age - (stage.low ? 0.16 : 0.08) - i * 0.05) / 0.6,
      {
        flip: hash(c.id + i) > 0.5,
        alpha: left,
      },
    );
    drawDown(
      stage,
      x,
      y,
      c.radius * 0.95,
      age - 0.06 - i * 0.05,
      stage.low ? 2 : 5,
      c.id + i * 40,
      SLAM_LIFE - 0.2,
    );
  }
}
