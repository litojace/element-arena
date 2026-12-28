// The faces of the bosses that are things: eyes, brows and mouths painted on a
// lit scene. A mood changes these; the thing under them stays the same.
import {
  dot,
  inside,
  line,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  openEye,
  type EyeColors,
  type Lash,
  type Look,
} from "../../../../apps/client/src/boss-redesign/kit/eye";
import type { Pt } from "../../../../apps/client/src/boss-redesign/kit/view";
import { stroke } from "../marks";

/** Two short lashes at the outer corner. */
const LASHES: Lash[] = [
  [0, 0.3, 0.02, 2.4],
  [2, 0.24, -0.16, 2],
];
export interface EyeSize {
  w: number;
  h: number;
}
/** One open eye; `out`: which side its outer corner is on. */
export const eye = (
  ctx: Ctx,
  at: Pt,
  out: 1 | -1,
  size: EyeSize,
  look: Look,
  colors: EyeColors,
) =>
  openEye(ctx, { at, ...size, out, plump: true, lashes: LASHES }, look, colors);
/** Two open eyes, `left` and `right` as we see them. */
export function eyes(
  ctx: Ctx,
  [left, right]: [Pt, Pt],
  size: EyeSize,
  look: Look,
  colors: EyeColors,
) {
  eye(ctx, left, -1, size, look, colors);
  eye(ctx, right, 1, size, look, colors);
}
/** Seeing stars: a spiral for each eye. */
export function dizzy(
  ctx: Ctx,
  at: Pt,
  r: number,
  dark: string,
  white: string,
) {
  dot(ctx, at.x, at.y, r + 2, r + 2, dark);
  dot(ctx, at.x, at.y, r, r, white);
  const p = new Path2D();
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 4.6,
      k = (i / 60) * r * 0.82;
    p.lineTo(at.x + Math.cos(a) * k, at.y + Math.sin(a) * k);
  }
  line(ctx, p, dark, r * 0.2);
}
/** One heavy brow; `down`: how far its inner end comes down. */
export const brow = (
  ctx: Ctx,
  at: Pt,
  out: 1 | -1,
  wide: number,
  down: number,
  color: string,
  thick = 7,
) =>
  stroke(
    ctx,
    [
      { x: at.x - wide * out, y: at.y + down },
      { x: at.x, y: at.y - 5 + down * 0.35 },
      { x: at.x + wide * out, y: at.y - down * 0.4 },
    ],
    thick,
    color,
    0.4,
  );
/** Two of them. */
export function brows(
  ctx: Ctx,
  [left, right]: [Pt, Pt],
  wide: number,
  down: number,
  color: string,
  thick = 7,
) {
  brow(ctx, left, -1, wide, down, color, thick);
  brow(ctx, right, 1, wide, down, color, thick);
}
export interface MouthLook {
  w: number;
  h: number;
  /** Its corners: up in a grin, down in a snarl. */
  corners: number;
  fangs?: number;
  /** A row of flat, rounded teeth along its top, this deep. */
  teeth?: number;
}
const MOUTH = { dark: "#2a0c24", deep: "#5c1534", tongue: "#f0607c" };
/** Teeth side by side, flat below with round corners, hung from above `top`. */
function teethRow(ctx: Ctx, at: Pt, w: number, top: number, deep: number) {
  const wide = (w * 1.7) / 6;
  for (let i = -3; i < 3; i++) {
    const tooth = new Path2D();
    tooth.roundRect(
      at.x + i * wide + 0.6,
      top - 12,
      wide - 1.2,
      deep + 12,
      2.6,
    );
    line(ctx, tooth, MOUTH.dark, 1.4);
    ctx.fillStyle = "#fffaf0";
    ctx.fill(tooth);
  }
}
/** A mouth wide open, `at` its middle: a tongue, and fangs if it has them. */
export function openMouth(
  ctx: Ctx,
  at: Pt,
  { w, h, corners, fangs = 0, teeth = 0 }: MouthLook,
) {
  const p = new Path2D(),
    side = at.y - corners;
  p.moveTo(at.x - w, side);
  p.quadraticCurveTo(at.x, at.y - h * 0.75 + corners * 0.6, at.x + w, side);
  p.bezierCurveTo(
    at.x + w * 0.95,
    at.y + h * 1.25,
    at.x - w * 0.95,
    at.y + h * 1.25,
    at.x - w,
    side,
  );
  p.closePath();
  line(ctx, p, MOUTH.dark, 5);
  ctx.fillStyle = MOUTH.deep;
  ctx.fill(p);
  inside(ctx, p, () => {
    dot(ctx, at.x, at.y - h * 0.3, w * 0.8, h * 0.6, MOUTH.dark);
    dot(ctx, at.x, at.y + h * 0.95, w * 0.62, h * 0.5, MOUTH.tongue);
    dot(ctx, at.x - w * 0.15, at.y + h * 0.75, w * 0.2, h * 0.12, "#ffa3b4");
    if (teeth) teethRow(ctx, at, w, at.y - h * 0.5, teeth);
    if (!fangs) return;
    for (const s of [-1, 1]) {
      const x = at.x + s * w * 0.56,
        top = at.y - h * 0.62,
        tooth = new Path2D();
      tooth.moveTo(x - fangs * 0.6, top);
      tooth.lineTo(x + fangs * 0.6, top);
      tooth.lineTo(x, top + fangs * 2 + h * 0.2);
      tooth.closePath();
      ctx.fillStyle = "#fffaf0";
      ctx.fill(tooth);
    }
  });
}
/** A shut mouth as one bent stroke, and a fang over the lip. */
export function lips(
  ctx: Ctx,
  points: [Pt, Pt, Pt],
  color: string,
  thick = 4.4,
  fang?: Pt,
) {
  stroke(ctx, points, thick, color, 0.5);
  if (!fang) return;
  const tooth = new Path2D();
  tooth.moveTo(fang.x - 4.4, fang.y);
  tooth.lineTo(fang.x + 4.4, fang.y);
  tooth.lineTo(fang.x, fang.y + 9);
  tooth.closePath();
  line(ctx, tooth, color, 2.6);
  ctx.fillStyle = "#fffaf0";
  ctx.fill(tooth);
}
