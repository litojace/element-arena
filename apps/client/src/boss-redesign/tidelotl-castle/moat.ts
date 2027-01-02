// The moat it stands in: a patch of deep water with a rim of foam.
import { dot, inside, line, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import type { Pt, View } from "../kit/view";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { LEG_NAMES, SIDES, UNIT, footOf, onSide, standsLower } from "./shape";

/** As wide as it stands and a little more, lying as every ring on the floor. */
export const MOAT = { rx: 108, ry: 108 * WORLD_ART.groundY };
const { rx: RX, ry: RY } = MOAT;
const WATER = ["#0b5a70", "#157f92", "#35b4b8", "#8fe9dd"];
export const MOAT_BOX: [number, number, number, number] = [-126, -86, 126, 86];
/** Its rim is never a plain oval, and alike on both sides: it is mirrored. */
function shore(k: number) {
  const p = new Path2D();
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2,
      r = k * (1 + 0.035 * Math.sin(a * 5) + 0.025 * Math.cos(a * 8));
    p.lineTo(Math.cos(a) * RX * r, Math.sin(a) * RY * r);
  }
  p.closePath();
  return p;
}
/** Where a leg stands in it: a ring of ripples, and the leg's shade. */
function ripple(ctx: Ctx, { x, y }: Pt) {
  dot(ctx, x, y, 7, 7 * WORLD_ART.groundY, alpha("#06303c", 0.5));
  for (const [r, a] of [
    [9, 0.95],
    [15, 0.5],
  ]) {
    const ring = new Path2D();
    ring.ellipse(x, y, r, r * WORLD_ART.groundY, 0, 0, Math.PI * 2);
    line(ctx, ring, alpha("#f2fffb", a), 1.5);
  }
}
export function paintMoat(ctx: Ctx, view: View) {
  const edge = shore(1);
  line(ctx, edge, alpha("#0a4a5c", 0.7), 5);
  ctx.fillStyle = WATER[2];
  ctx.fill(edge);
  inside(ctx, edge, () => {
    wash(ctx, 0, 0, RX, RY, WATER[0], alpha(WATER[1], 0), 0, 0.45);
    for (const [k, a] of [
      [0.9, 0.6],
      [0.76, 0.35],
    ])
      line(ctx, shore(k), alpha(WATER[3], a), 1.6);
    wash(
      ctx,
      0,
      -3,
      84,
      84 * WORLD_ART.groundY,
      alpha("#06303c", 0.62),
      alpha("#06303c", 0),
      0,
      0.4,
    );
    for (const side of SIDES)
      for (const name of LEG_NAMES) {
        const foot = onSide(footOf(name), side),
          { x, y } = view.at(foot);
        ripple(ctx, { x: x * UNIT, y: (y + standsLower(view, foot)) * UNIT });
      }
  });
  line(ctx, edge, "#f2fffb", 2.6);
}

/** A streak of foam that rides round with the water, thin at both ends. */
export function paintEddy(ctx: Ctx) {
  const streak = (half: number, thick: number, y: number) => {
    const p = new Path2D();
    p.moveTo(-half, y);
    p.quadraticCurveTo(0, y + 9 - thick, half, y);
    p.quadraticCurveTo(0, y + 9 + thick, -half, y);
    return p;
  };
  ctx.fillStyle = alpha("#0a4a5c", 0.45);
  ctx.fill(streak(31, 5.4, -3));
  ctx.fillStyle = "#f2fffb";
  ctx.fill(streak(28, 3.4, -4));
}
