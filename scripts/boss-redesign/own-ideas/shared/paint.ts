// What every idea is put together from: solids with one line round them, the
// shadow under a boss, and small flat marks.
import {
  wash,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import type { Rgb } from "../../../../apps/client/src/boss-redesign/kit/color";
import type {
  Pt,
  Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import type { Field } from "../../inkpurr-ideas/field";
import { paintField, type Hit, type Showing } from "../../inkpurr-ideas/march";
import { outlined } from "../../inkpurr-ideas/piece";
import { FRONT, litAt, type Lit } from "./light";

/** The shared pen (docs/art-line-weight.md). */
export const PEN = 2.1;

export interface SolidLook extends Showing {
  line: string;
  /** Thinner than the pen, for something small. */
  width?: number;
  /** What else keeps light off it (itself, if left out). */
  around?: Field;
  root?: { x: number; y: number; r: number };
}
/** One solid from the front, lit, with its line. */
export function paintPart(
  ctx: Ctx,
  field: Field,
  color: (hit: Hit, lit: Lit) => Rgb,
  { line, width = PEN, around = field, root, ...showing }: SolidLook,
) {
  outlined(
    ctx,
    width,
    (own) =>
      paintField(
        own,
        field,
        FRONT,
        (hit) => color(hit, litAt(hit, around)),
        showing,
      ),
    root,
    line,
  );
}
/** Where a point of the body shows. */
export const at = (x: number, y: number, z: number): Pt =>
  FRONT.at({ x, y, z } as Vec);

/** The dark under a boss, darkest where it touches the floor. */
export function contactShadow(
  ctx: Ctx,
  rgb: string,
  { x = 0, y = 4, rx = 110, ry = 34, strong = 0.6 } = {},
) {
  wash(
    ctx,
    x + rx * 0.08,
    y,
    rx,
    ry,
    `rgba(${rgb},${strong})`,
    `rgba(${rgb},0)`,
    0,
    0.35,
  );
}
/** A soft mark of light laid on what is there. */
export function shine(
  ctx: Ctx,
  spot: Pt,
  rx: number,
  ry: number,
  rgb: string,
  strong: number,
  turn = 0,
) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  wash(
    ctx,
    spot.x,
    spot.y,
    rx,
    ry,
    `rgba(${rgb},${strong})`,
    `rgba(${rgb},0)`,
    turn,
    0.05,
  );
  ctx.restore();
}
/** A four-pointed glint. */
export function sparkle(ctx: Ctx, { x, y }: Pt, r: number, color = "#fffdf2") {
  const star = new Path2D();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      tip = [x + Math.cos(a) * r, y + Math.sin(a) * r],
      next = a + Math.PI / 2;
    if (!i) star.moveTo(tip[0], tip[1]);
    star.quadraticCurveTo(x, y, x + Math.cos(next) * r, y + Math.sin(next) * r);
  }
  ctx.fillStyle = color;
  ctx.fill(star);
}
/** A heart about its middle, `r` from there to its side. */
export function heartOf(r: number) {
  const p = new Path2D();
  p.moveTo(0, r * 0.95);
  p.bezierCurveTo(-r * 0.45, r * 0.55, -r * 1.08, r * 0.12, -r, -r * 0.42);
  p.bezierCurveTo(-r * 0.9, -r * 0.98, -r * 0.2, -r * 1.02, 0, -r * 0.45);
  p.bezierCurveTo(r * 0.2, -r * 1.02, r * 0.9, -r * 0.98, r, -r * 0.42);
  p.bezierCurveTo(r * 1.08, r * 0.12, r * 0.45, r * 0.55, 0, r * 0.95);
  p.closePath();
  return p;
}
