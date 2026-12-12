import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { groundHalfRing } from "./ground-arc";
import type { FxContext } from "./skin-fx";

/**
 * Where an effect's ground is, in screen pixels: the champion's ground point
 * (ground.ts), which is the standard feet line lowered by its `drop` (rig
 * units; `rigGroundDrop`). Skin rings, signature floors and Awakening seals
 * lie here, on the champion's shadow and aura, never on the bare feet line:
 * Shadopus's Mythical rings floated over its shadow that way (owner, 6 Dec).
 */
export const fxGroundY = (ctx: { y: number; sc: number; drop?: number }) =>
  ctx.y + (WORLD_ART.fighterFeet + (ctx.drop ?? 0)) * ctx.sc;

/** Points around an ellipse, for orbiting motes. */
export const orbit = (ctx: FxContext, i: number, n: number, speed: number, rx: number, ry: number, dy = -10) => {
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

/** Split a ground ring at its side points so its far arc is occluded. */
export function groundRing(
  ctx: FxContext,
  width: number,
  color: number,
  alpha: number,
  lineWidth: number,
) {
  const { x, g, under } = ctx;
  const cy = fxGroundY(ctx),
    rx = width / 2,
    ry = (width * groundFlat(ctx)) / 2;
  // Near half in front, far half behind, closed up at the sides.
  for (const near of [true, false]) {
    const layer = near ? g : under;
    layer.lineStyle(lineWidth, color, alpha).beginPath();
    groundHalfRing(x, cy, rx, ry, near, 32).forEach((p, i) =>
      i ? layer.lineTo(p.x, p.y) : layer.moveTo(p.x, p.y),
    );
    layer.strokePath();
  }
}

