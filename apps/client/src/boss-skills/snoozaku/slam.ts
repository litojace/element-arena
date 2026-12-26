// Trunk Slam: its trunk grows, rears up, holds, and is slapped flat along the
// lane onto a cushion of cloud. The down is still coming down when the next
// one lands.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { CRACKED } from "../../floor-marks/looks/stone";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import { drawMark } from "../kit/floor-mark";
import type { BossCast } from "../../boss-performance";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { drawDown, drawPuff } from "./clouds";
import { DREAM } from "./palette";
import { drawTrunk } from "./trunk";
import type { Lane } from "./trunk-line";

export const SLAM_LIFE = AFTERMATH;
/** How far the floor splits, of the lane it struck: how wide, and from where to where. */
const SPLIT = { wide: 0.85, from: 0.16, to: 0.98 };
/** How long the down thrown up takes to come down (s). */
const DOWN_LIFE = 1.2;
/** The share of its warning when it starts to come down. */
const FALLS = 0.92;

/** It rears up, holds and comes down, all of it one trunk. */
export function slamWarning(stage: Stage, w: RaidWarning) {
  const p = stage.progress(w),
    down = clamp((p - FALLS) / (1 - FALLS));
  drawTrunk(stage.body, w, easeOut((p - 0.04) / 0.55), 0.96 * down ** 2);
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
/** The tiles under it, split down the middle of the lane. */
function split(stage: Stage, hit: Landing) {
  const { x, y, tx, ty, radius } = hit.cast,
    { wide, from, to } = SPLIT;
  drawMark(stage, hit, {
    look: CRACKED,
    dark: DREAM.fur[0],
    x: mix(x, tx, from),
    y: mix(y, ty, from),
    r: radius * wide,
    angle: Math.atan2(ty - y, tx - x),
    long: Math.hypot(tx - x, ty - y) * (to - from),
  });
}
/** The cushion of cloud it lands on, squeezed out on both sides of it. */
function cushion(stage: Stage, c: BossCast, age: number, left: number) {
  const pairs = stage.low ? 3 : 6,
    out = easeOut(age / 0.22),
    thins = smooth((age - 0.3) / 0.6),
    long = Math.hypot(c.tx - c.x, c.ty - c.y) || 1,
    nx = -(c.ty - c.y) / long,
    ny = (c.tx - c.x) / long;
  for (let i = 0; i < pairs * 2; i++) {
    const s = (Math.floor(i / 2) + 0.35 + 0.5 * hash(c.id + i)) / pairs,
      far = (i % 2 ? 1 : -1) * c.radius * (0.3 + 0.42 * out);
    drawPuff(
      stage,
      mix(c.x, c.tx, s) + nx * far,
      mix(c.y, c.ty, s) + ny * far + 12,
      0,
      c.id + i * 5,
      {
        scale: (0.5 + 0.34 * hash(i + 3)) * out * (1 - 0.55 * thins),
        alpha: (1 - thins) * left,
        depth: LYING + 0.004,
      },
    );
  }
}
export function drawSlam(stage: Stage, hit: Landing) {
  const { cast: c, age } = hit,
    left = leftOf(age, clearsAt(hit, stage.state));
  split(stage, hit);
  struck(stage, c, 1 - smooth((age - 0.05) / 0.35));
  cushion(stage, c, age, left);
  // It lies a moment, and draws back into its face.
  drawTrunk(stage.body, c, 1 - smooth((age - 0.18) / 0.3), 1);
  const bursts = stage.low ? 1 : 2;
  for (let i = 0; i < bursts; i++) {
    const s = (i + 0.5) / bursts;
    drawDown(
      stage,
      mix(c.x, c.tx, s),
      mix(c.y, c.ty, s),
      c.radius * 0.95,
      age - 0.06 - i * 0.05,
      stage.low ? 2 : 5,
      c.id + i * 40,
      DOWN_LIFE,
    );
  }
}
