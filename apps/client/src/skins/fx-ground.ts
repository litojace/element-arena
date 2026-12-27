import type Phaser from "phaser";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { groundHalfRing } from "./ground-arc";
import { ringSize } from "./ring-bake";
import type { FxContext } from "./skin-fx";

/**
 * Where an effect's ground is, in screen pixels: the champion's ground point
 * (ground.ts), which is the standard feet line lowered by its `drop` (rig
 * units; `rigGroundDrop`). Skin rings, signature floors and Awakening seals
 * lie here, on the champion's shadow and aura, never on the bare feet line:
 * Shadopus's Mythical rings floated over its shadow that way (owner, 6 Dec).
 * A caller whose `y` moves off the ground (the Plaza's breath and jump)
 * gives the ground itself as `groundY`, so the rings never ride the body.
 */
export const fxGroundY = (ctx: {
  y: number;
  sc: number;
  drop?: number;
  groundY?: number;
}) => ctx.groundY ?? ctx.y + (WORLD_ART.fighterFeet + (ctx.drop ?? 0)) * ctx.sc;

/** Points around an ellipse, for orbiting motes. */
export const orbit = (
  ctx: FxContext,
  i: number,
  n: number,
  speed: number,
  rx: number,
  ry: number,
  dy = -10,
) => {
  const a = ctx.now / speed + (i / n) * Math.PI * 2;
  return {
    x: ctx.x + Math.cos(a) * rx * ctx.sc,
    y: ctx.y + dy * ctx.sc + Math.sin(a) * ry * ctx.sc,
    front: Math.sin(a) > 0,
  };
};

/** Skin rings lie where the shadow and auras do: centred on the champion's
 * ground point (the feet line, lower by its `drop`), on the same ground
 * plane, so they stay on and parallel with them. */
export const groundFlat = (ctx: FxContext) => ctx.flat ?? WORLD_ART.groundY;

/**
 * A ring on the ground round (x, cy), `rx` by `ry`: split at its side points
 * so its far arc is occluded. Near half in front (`g`), far half behind
 * (`under`), closed up at the sides. The fighter's own floor rings (the
 * ultimate-ready ring, animation/rig.ts) lie on the ground the same way.
 */
export function strokeGroundRing(
  g: Phaser.GameObjects.Graphics,
  under: Phaser.GameObjects.Graphics,
  x: number,
  cy: number,
  rx: number,
  ry: number,
  color: number,
  alpha: number,
  lineWidth: number,
) {
  for (const near of [true, false]) {
    const layer = near ? g : under;
    layer.lineStyle(lineWidth, color, alpha).beginPath();
    groundHalfRing(x, cy, rx, ry, near, 32).forEach((p, i) =>
      i ? layer.lineTo(p.x, p.y) : layer.moveTo(p.x, p.y),
    );
    layer.strokePath();
  }
}

/**
 * A skin's ring on the ground, `width` across. `still`: one that keeps its
 * size and colour from frame to frame (a Mythical's at rest; only its alpha
 * pulses), which a stage or the Plaza places as a picture painted once
 * (ring-bake.ts). A ring that grows or moves (a shockwave) draws live:
 * every frame of it would be a new picture.
 */
export function groundRing(
  ctx: FxContext,
  width: number,
  color: number,
  alpha: number,
  lineWidth: number,
  still = false,
) {
  // A story comic draws no skin on the ground (FxContext.noGround).
  if (ctx.noGround) return;
  const cy = fxGroundY(ctx),
    flat = groundFlat(ctx);
  const sink = still ? ctx.rings : undefined;
  if (!sink) {
    strokeGroundRing(
      ctx.g,
      ctx.under,
      ctx.x,
      cy,
      width / 2,
      (width * flat) / 2,
      color,
      alpha,
      lineWidth,
    );
    return;
  }
  // Painted at the size on screen, at full strength: each half is one
  // stroke, so the picture at this frame's alpha is the stroke at it.
  const rx = (width / 2) * sink.res,
    line = lineWidth * sink.res;
  const ring = sink.ring(
    `ground-ring|${color}|${ringSize(rx)}|${ringSize(line)}|${flat}`,
    // Out to the stroke's edge and a pixel more.
    rx + line / 2 + 1,
    rx * flat + line / 2 + 1,
    (under, front, x, y) =>
      strokeGroundRing(front, under, x, y, rx, rx * flat, color, 1, line),
  );
  sink.place(ring, ctx.x, cy, alpha);
}

/**
 * A Mythical's ground ring at Stage I: Stage II's larger ring, thinner, and
 * still, with nothing turning on it.
 */
export const quietRing = (ctx: FxContext, color: number) =>
  groundRing(ctx, 56 * ctx.sc, color, 0.55, 1.6 * ctx.sc, true);
