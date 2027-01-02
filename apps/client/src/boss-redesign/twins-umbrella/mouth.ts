// The umbrellas' mouths: open ones with a tongue and, in a rage, a row of flat
// teeth (kit/flat-teeth.ts), and shut ones as a single brush stroke.
import { bentPath, shownAt, type Bend } from "../kit/bent";
import { dot, inside, line, type Ctx } from "../kit/brush";
import { paintFlatRow } from "../kit/flat-teeth";
import { lerp } from "../kit/color";
import type { Pt } from "../kit/view";
import { stroke } from "../sculpt/marks";
import type { Colors } from "./palette";

export interface OpenMouth {
  /** Half its width, and half its height. */
  w: number;
  h: number;
  /** Its corners: up in a grin, down in a snarl. */
  corners: number;
  /** A row of teeth along its upper lip, this long. */
  teeth?: number;
}
/** A shut one: half its width, and how far its middle hangs under its corners. */
export interface Lips {
  half: number;
  bend: number;
}
const TOOTH = "#fffaf0";
type Inside = Colors["mouth"];

/** Where its upper lip is at `u` (-1 to 1): the curve its opening is drawn with. */
const upperLip =
  (at: Pt, h: number, corners: number) =>
  (u: number): number => {
    const t = (u + 1) / 2,
      over = 2 * t * (1 - t);
    return lerp(at.y - corners, at.y - h * 0.75 + corners * 0.6, over);
  };
/** A bend about a mouth's own middle, for points on the page. */
const about =
  (at: Pt, bend: Bend): Bend =>
  ({ x, y }) => {
    const p = bend({ x: x - at.x, y: y - at.y });
    return { x: at.x + p.x, y: at.y + p.y };
  };
/** How far under its middle an open one reaches, its edge with it. */
export const lowOf = (m: OpenMouth | Lips) =>
  "half" in m
    ? Math.abs(m.bend) * 0.8 + 2
    : m.h * 0.94 - m.corners * 0.25 + 2.5;
/** `at` its middle; `bend` lays it on the cloth in a turned view. */
export function openMouth(
  ctx: Ctx,
  at: Pt,
  { w, h, corners, teeth }: OpenMouth,
  { dark, deep, tongue, shine }: Inside,
  bend?: Bend,
) {
  const placed = bend && about(at, bend),
    side = at.y - corners,
    p = bentPath(placed, (p) => {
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
    }),
    soft = (x: number, y: number, rx: number, ry: number, color: string) => {
      const spot = placed?.({ x, y }) ?? { x, y };
      dot(ctx, spot.x, spot.y, rx * shownAt(placed, { x, y }), ry, color);
    };
  line(ctx, p, dark, 5);
  ctx.fillStyle = deep;
  ctx.fill(p);
  inside(ctx, p, () => {
    soft(at.x, at.y - h * 0.3, w * 0.8, h * 0.6, dark);
    soft(at.x, at.y + h * 0.95, w * 0.62, h * 0.5, tongue);
    soft(at.x - w * 0.15, at.y + h * 0.75, w * 0.2, h * 0.12, shine);
    if (teeth) {
      const lip = upperLip(at, h, corners);
      paintFlatRow(
        ctx,
        (u, down) => {
          const spot = { x: at.x + u * w, y: lip(u) + down * teeth };
          return placed?.(spot) ?? spot;
        },
        { tooth: TOOTH, seam: dark, fine: 1 },
      );
    }
  });
}
export function lips(
  ctx: Ctx,
  at: Pt,
  { half, bend: hang }: Lips,
  pen: string,
  bend?: Bend,
) {
  const placed = bend ? about(at, bend) : (p: Pt) => p,
    ends = at.y - hang * 0.8;
  stroke(
    ctx,
    [
      placed({ x: at.x - half, y: ends }),
      placed({ x: at.x, y: at.y + hang * 0.8 }),
      placed({ x: at.x + half, y: ends }),
    ],
    3.6,
    pen,
  );
}
