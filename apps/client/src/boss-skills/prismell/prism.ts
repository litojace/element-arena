// The prism a lance goes through: it stands up out of the floor where the lane
// leaves the body, white light from its heart going in at the tip and all six
// colors coming out at its foot.
import type { Throw } from "../kit/thrown";
import { overshoot, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawSplinters, flare, shellOf } from "./glass";
import { GLASS, SPECTRUM } from "./palette";

/** Its tip above its foot, and how far from the body it stands (px). */
const TIP = 60,
  CLEAR = { across: 104, up: 74 };

interface Aim {
  x: number;
  y: number;
  tx: number;
  ty: number;
}
/** Its foot: on the lane, just clear of the body. */
export function prismAt({ x, y, tx, ty }: Aim) {
  const long = Math.hypot(tx - x, ty - y) || 1,
    dx = (tx - x) / long,
    dy = (ty - y) / long,
    out = Math.min(long, 1 / Math.hypot(dx / CLEAR.across, dy / CLEAR.up));
  return { x: x + dx * out, y: y + dy * out };
}
/**
 * The prism, `up` of the way out of the floor and `light` full (0 to 1), and
 * the light that comes down to it.
 */
export function drawPrism(
  stage: Stage,
  aim: Aim,
  { up, light, alpha = 1 }: { up: number; light: number; alpha?: number },
) {
  if (up < 0.03 || alpha < 0.02) return;
  const at = prismAt(aim),
    { heart } = shellOf(stage),
    tip = { x: at.x, y: at.y - TIP * up },
    { solid } = stage.fx;
  stage.fx.ground
    .fillStyle(GLASS.line, 0.28 * alpha)
    .fillEllipse(at.x + 6, at.y + 3, 74 * Math.min(1, up), 18);
  for (const [frame, seen] of [
    [0, 1],
    [1, light],
  ] as const)
    if (seen > 0.02)
      stage.put(`prism-${frame}`, at.x, at.y + 6, 0, {
        tall: up,
        alpha: alpha * seen,
      });
  if (light < 0.02) return;
  // Gold at its edges: white alone is lost on the pale floor and shell.
  for (const [wide, color] of [
    [9, GLASS.sun[0]],
    [4.5, GLASS.white],
  ])
    solid
      .lineStyle(wide * light, color, light * alpha)
      .lineBetween(heart.x, heart.y, tip.x, tip.y);
  flare(solid, tip.x, tip.y, 10 + 22 * light, GLASS.sun[1], light * alpha);
}
/** Coming up while the lance is aimed, `u` 0 to 1, and filling with light. */
export const raisePrism = (stage: Stage, aim: Aim, u: number) =>
  drawPrism(stage, aim, {
    up: Math.max(0, overshoot((u - 0.04) / 0.26)),
    light: smooth((u - 0.4) / 0.5),
  });
/** What it breaks into. */
export function prismShards(stage: Stage, aim: Aim, seed: number): Throw[] {
  const at = prismAt(aim);
  return Array.from({ length: stage.low ? 3 : 7 }, (_, i) => ({
    from: at,
    angle: (i / 7) * TAU + 0.4,
    speed: 60 + ((i * 5) % 7) * 14,
    up: 130 + ((i * 3) % 7) * 22,
    seed: seed + i * 13,
  }));
}
/** It holds while the light goes through, then breaks as the last color goes. */
export function spendPrism(
  stage: Stage,
  aim: Aim,
  age: number,
  o: { holds: number; left: number; shards: readonly Throw[] },
) {
  drawPrism(stage, aim, {
    up: 1,
    light: 1 - smooth((age - o.holds * 0.4) / (o.holds * 0.6)),
    alpha: 1 - smooth((age - o.holds) / 0.12),
  });
  if (!stage.calm)
    drawSplinters(stage, o.shards, age - o.holds, {
      colors: SPECTRUM,
      left: o.left,
      up: 30,
      size: 0.55,
    });
}
