// The umbrellas' mouths: open ones with a tongue and, in a rage, a row of flat
// teeth (never a pointed one), and shut ones as a single brush stroke.
import { dot, inside, line, type Ctx } from "../kit/brush";
import type { Pt } from "../kit/view";
import { stroke } from "../sculpt/marks";
import type { Colors } from "./palette";

export interface OpenMouth {
  /** Half its width, and half its height. */
  w: number;
  h: number;
  /** Its corners: up in a grin, down in a snarl. */
  corners: number;
  /** A row of flat, rounded teeth along its top, this deep. */
  teeth?: number;
}
/** A shut one: half its width, and how far its middle hangs under its corners. */
export interface Lips {
  half: number;
  bend: number;
}
const TEETH = 6;
type Inside = Colors["mouth"];

function teethRow(
  ctx: Ctx,
  at: Pt,
  w: number,
  top: number,
  deep: number,
  dark: string,
) {
  const wide = (w * 1.7) / TEETH;
  for (let i = -TEETH / 2; i < TEETH / 2; i++) {
    const tooth = new Path2D();
    tooth.roundRect(
      at.x + i * wide + 0.6,
      top - 12,
      wide - 1.2,
      deep + 12,
      2.6,
    );
    line(ctx, tooth, dark, 1.4);
    ctx.fillStyle = "#fffaf0";
    ctx.fill(tooth);
  }
}
/** How far under its middle an open one reaches, its edge with it. */
export const lowOf = (m: OpenMouth | Lips) =>
  "half" in m
    ? Math.abs(m.bend) * 0.8 + 2
    : m.h * 0.94 - m.corners * 0.25 + 2.5;
/** `at` its middle, `thin` how much of its width shows. */
export function openMouth(
  ctx: Ctx,
  at: Pt,
  { w: half, h, corners, teeth }: OpenMouth,
  thin: number,
  { dark, deep, tongue, shine }: Inside,
) {
  const p = new Path2D(),
    w = half * thin,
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
  line(ctx, p, dark, 5);
  ctx.fillStyle = deep;
  ctx.fill(p);
  inside(ctx, p, () => {
    dot(ctx, at.x, at.y - h * 0.3, w * 0.8, h * 0.6, dark);
    dot(ctx, at.x, at.y + h * 0.95, w * 0.62, h * 0.5, tongue);
    dot(ctx, at.x - w * 0.15, at.y + h * 0.75, w * 0.2, h * 0.12, shine);
    if (teeth) teethRow(ctx, at, w, at.y - h * 0.5, teeth, dark);
  });
}
export function lips(
  ctx: Ctx,
  at: Pt,
  { half, bend }: Lips,
  thin: number,
  pen: string,
) {
  const w = half * thin,
    ends = at.y - bend * 0.8;
  stroke(
    ctx,
    [
      { x: at.x - w, y: ends },
      { x: at.x, y: at.y + bend * 0.8 },
      { x: at.x + w, y: ends },
    ],
    3.6,
    pen,
  );
}
