// A twin's eye: a big wet ball with a lid of its own jelly. A look is how far
// the lid is down and how it slants; shut ones are only a line.
import {
  dot,
  inside,
  line,
  linear,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import { alpha } from "../kit/color";
import type { Pt } from "../kit/view";
import type { EyeInks } from "./palette";

export interface OpenLook {
  /** How far the lid has come down: 0 open, 1 shut. */
  lid?: number;
  /** Above zero its inner end is lower (cross); below, it droops outward. */
  slant?: number;
  /** Where it looks: toward its own front, and down. */
  look?: Pt;
  /** The pupil, of the iris; `lit`: a blazing iris round a slit. */
  pupil?: number;
  lit?: boolean;
  big?: number;
}
export type ShutLook = "closed" | "squeezed" | "dizzy";
/** One eye on the bell. `side`: −1 on the viewer's left, 1 on the right. */
export interface EyeAt {
  spot: Pt;
  side: number;
  w: number;
  h: number;
  ink: string;
}
const IRIS = 0.86;

export function openEye(
  ctx: Ctx,
  { spot, side, w: wide, h: high, ink }: EyeAt,
  {
    lid = 0,
    slant = 0,
    look = { x: 0, y: 0 },
    pupil = 0.58,
    lit = false,
    big = 1,
  }: OpenLook,
  inks: EyeInks,
) {
  const w = wide * big,
    h = high * big,
    iris = lit ? inks.blaze : inks.iris;
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.scale(side, 1);
  const ball = new Path2D();
  ball.ellipse(0, 0, w, h, 0, 0, Math.PI * 2);
  const lidAt = (x: number) =>
      -h * 1.02 +
      2 * h * lid -
      (x / w) * h * slant -
      (1 - (x / w) ** 2) * h * 0.16 * (1 - lid),
    lidLine = () => {
      const path = new Path2D();
      for (let i = 0; i <= 16; i++) {
        const x = w * (-1.2 + (2.4 * i) / 16);
        path.lineTo(x, lidAt(x));
      }
      return path;
    };
  line(ctx, ball, ink, 4.2);
  inside(ctx, ball, () => {
    ctx.fillStyle = linear(ctx, { x: 0, y: -h }, { x: 0, y: h }, [
      [0, "#d9d2ea"],
      [0.5, "#ffffff"],
      [1, "#fffdf8"],
    ]);
    ctx.fillRect(-w, -h, w * 2, h * 2);
    const x = look.x * w * 0.4 * side,
      y = look.y * h * 0.35,
      r = high * IRIS,
      rx = Math.min(r, wide * 0.92);
    dot(ctx, x, y, rx + 1.4, r + 1.4, ink);
    dot(
      ctx,
      x,
      y,
      rx,
      r,
      linear(ctx, { x, y: y - r }, { x, y: y + r }, [
        [0, iris[0]],
        [0.55, iris[1]],
        [1, iris[2]],
      ]),
    );
    if (lit) dot(ctx, x, y, rx * 0.2, r * 0.68, inks.pupil);
    else dot(ctx, x, y, rx * pupil, r * pupil * 1.05, inks.pupil);
    // Light gathered in the foot of the iris.
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    wash(
      ctx,
      x,
      y + r * 0.62,
      rx * 0.62,
      r * 0.3,
      alpha(iris[2], 0.75),
      alpha(iris[2], 0),
    );
    ctx.restore();
    const shade = lidLine();
    shade.lineTo(w * 1.2, -h * 2);
    shade.lineTo(-w * 1.2, -h * 2);
    shade.closePath();
    // The lid's shadow.
    ctx.save();
    ctx.translate(0, h * 0.24);
    ctx.fillStyle = alpha(ink, 0.26);
    ctx.fill(shade);
    ctx.restore();
    // The light in it, from the viewer's left, clear of the lid.
    const gleam = Math.max(y - r * 0.34, lidAt(0) + h * 0.32);
    dot(ctx, x - side * rx * 0.36, gleam, rx * 0.31, r * 0.33, "#fff");
    dot(ctx, x + side * rx * 0.36, y + r * 0.4, rx * 0.15, r * 0.15, "#fff");
    if (lid > 0) {
      ctx.fillStyle = linear(ctx, { x: 0, y: -h }, { x: 0, y: lidAt(0) }, [
        [0, inks.crease],
        [1, inks.lid],
      ]);
      ctx.fill(shade);
    }
    line(ctx, lidLine(), ink, 4);
  });
  ctx.restore();
}
const steps = (n: number, of: (u: number) => Pt) =>
  through(Array.from({ length: n + 1 }, (_, i) => of((i / n) * 2 - 1)));

export function shutEye(
  ctx: Ctx,
  { spot, side, w, h, ink }: EyeAt,
  how: ShutLook,
  inks: EyeInks,
) {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.scale(side, 1);
  if (how === "closed")
    line(
      ctx,
      steps(12, (u) => ({ x: u * w * 0.92, y: h * (0.42 - 0.42 * u * u) })),
      ink,
      4.6,
    );
  else if (how === "squeezed") {
    const arrow = new Path2D();
    arrow.moveTo(w * 0.72, -h * 0.55);
    arrow.lineTo(-w * 0.6, 0);
    arrow.lineTo(w * 0.72, h * 0.5);
    line(ctx, arrow, ink, 5);
  } else {
    dot(ctx, 0, 0, w + 2.1, h + 2.1, ink);
    dot(ctx, 0, 0, w, h, "#fffdf8");
    line(
      ctx,
      steps(44, (u) => {
        const t = (u + 1) / 2,
          a = t * Math.PI * 4.2 - 0.6,
          r = 0.06 + t * 0.72;
        return { x: Math.cos(a) * r * w, y: Math.sin(a) * r * h };
      }),
      inks.iris[0],
      3.6,
    );
  }
  ctx.restore();
}
