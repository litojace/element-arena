// The faces of the ideas: big wet eyes with a lid of their own skin, blush
// and mouths.
import {
  dot,
  inside,
  line,
  linear,
  radial,
  wash,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import { alpha } from "../../../../apps/client/src/boss-redesign/kit/color";
import type { Pt } from "../../../../apps/client/src/boss-redesign/kit/view";

export interface EyeColors {
  line: string;
  /** The iris from its dark top to its bright foot. */
  iris: [string, string, string];
  pupil: string;
  lid: string;
  /** The lid's light upper edge. */
  crease: string;
}
export interface EyeLook {
  w: number;
  h: number;
  /** How far the lid has come down: 0 open, 1 shut. */
  lid?: number;
  /** Above zero its inner end is lower (cross); below, it droops outward. */
  slant?: number;
  /** How far the lower lid pushes up. */
  smile?: number;
  look?: Pt;
  /** The iris, of the eye's height; the pupil, of the iris. */
  iris?: number;
  pupil?: number;
  lashes?: number;
}
/** `side`: −1 the eye on the viewer's left, 1 the one on the right. */
export function paintEye(
  ctx: Ctx,
  spot: Pt,
  side: number,
  colors: EyeColors,
  {
    w,
    h,
    lid = 0,
    slant = 0,
    smile = 0,
    look = { x: 0, y: 0 },
    iris = 0.86,
    pupil = 0.58,
    lashes = 0,
  }: EyeLook,
) {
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
    edge = (path: Path2D) => {
      for (let i = 0; i <= 16; i++) {
        const x = w * (-1.2 + (2.4 * i) / 16);
        if (i) path.lineTo(x, lidAt(x));
        else path.moveTo(x, lidAt(x));
      }
    };
  line(ctx, ball, colors.line, 4.2);
  inside(ctx, ball, () => {
    ctx.fillStyle = linear(ctx, { x: 0, y: -h }, { x: 0, y: h }, [
      [0, "#d9d2ea"],
      [0.5, "#ffffff"],
      [1, "#fffdf8"],
    ]);
    ctx.fillRect(-w, -h, w * 2, h * 2);
    const x = look.x * w * 0.4 * side,
      y = look.y * h * 0.35,
      r = h * iris,
      rx = Math.min(r, w * 0.92);
    dot(ctx, x, y, rx + 1.4, r + 1.4, colors.line);
    dot(
      ctx,
      x,
      y,
      rx,
      r,
      linear(ctx, { x, y: y - r }, { x, y: y + r }, [
        [0, colors.iris[0]],
        [0.55, colors.iris[1]],
        [1, colors.iris[2]],
      ]),
    );
    dot(ctx, x, y - r * 0.02, rx * pupil, r * pupil * 1.05, colors.pupil);
    // Light gathered in the foot of the iris.
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    wash(
      ctx,
      x,
      y + r * 0.62,
      rx * 0.62,
      r * 0.3,
      alpha(colors.iris[2], 0.75),
      alpha(colors.iris[2], 0),
    );
    ctx.restore();
    // The lid's shadow.
    const shade = new Path2D();
    edge(shade);
    shade.lineTo(w * 1.2, -h * 2);
    shade.lineTo(-w * 1.2, -h * 2);
    shade.closePath();
    ctx.save();
    ctx.translate(0, h * 0.24);
    ctx.fillStyle = alpha(colors.line, 0.26);
    ctx.fill(shade);
    ctx.restore();
    dot(ctx, x - side * rx * 0.36, y - r * 0.34, rx * 0.31, r * 0.33, "#fff");
    dot(ctx, x + side * rx * 0.36, y + r * 0.4, rx * 0.15, r * 0.15, "#fff");
    if (lid > 0) {
      ctx.fillStyle = linear(ctx, { x: 0, y: -h }, { x: 0, y: lidAt(0) }, [
        [0, colors.crease],
        [1, colors.lid],
      ]);
      ctx.fill(shade);
    }
    if (smile) {
      const cheek = new Path2D();
      cheek.ellipse(0, h * (2.35 - smile), w * 1.7, h * 1.3, 0, 0, 7);
      ctx.fillStyle = colors.lid;
      ctx.fill(cheek);
      line(ctx, cheek, colors.line, 2.4);
    }
    const rim = new Path2D();
    edge(rim);
    line(ctx, rim, colors.line, 4);
  });
  // Lashes sweep out from the lid's outer end.
  for (let i = 0; i < lashes; i++) {
    const t = 1 - i * 0.3,
      x = w * Math.sin(t * 1.35),
      onBall = -h * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)),
      y = Math.max(onBall, lidAt(x)),
      long = h * (0.5 - i * 0.07),
      lash = new Path2D();
    lash.moveTo(x - 2.2, y - 1.4);
    lash.quadraticCurveTo(
      x + long * 0.55,
      y - long * 0.1,
      x + long * (0.95 - i * 0.22),
      y - long * (0.62 + i * 0.2),
    );
    lash.quadraticCurveTo(x + long * 0.6, y + long * 0.22, x + 0.4, y + 2.6);
    lash.closePath();
    ctx.fillStyle = colors.line;
    ctx.fill(lash);
  }
  ctx.restore();
}
export const blush = (
  ctx: Ctx,
  spot: Pt,
  rx: number,
  ry: number,
  color: string,
  strong = 0.55,
) =>
  wash(
    ctx,
    spot.x,
    spot.y,
    rx,
    ry,
    alpha(color, strong),
    alpha(color, 0),
    0,
    0.25,
  );

export interface MouthLook {
  /** Half its width, how far it opens, and how much higher its right end is. */
  w: number;
  open: number;
  tilt?: number;
  fangs?: (-1 | 1)[];
  line: string;
}
/** A smile, open or shut, about the middle of its upper lip. */
export function paintMouth(
  ctx: Ctx,
  spot: Pt,
  { w, open, tilt = 0, fangs = [], line: ink }: MouthLook,
) {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.rotate(-tilt);
  const dip = w * 0.42;
  if (open) {
    const shape = new Path2D();
    shape.moveTo(-w * 0.82, -dip * 0.1);
    shape.quadraticCurveTo(0, dip * 1.15, w * 0.82, -dip * 0.1);
    shape.bezierCurveTo(
      w * 0.7,
      open * 1.15,
      -w * 0.7,
      open * 1.15,
      -w * 0.82,
      -dip * 0.1,
    );
    shape.closePath();
    ctx.fillStyle = radial(ctx, { x: 0, y: open * 0.2 }, w, [
      [0, "#4a0b1e"],
      [1, "#8a1f38"],
    ]);
    ctx.fill(shape);
    inside(ctx, shape, () =>
      dot(ctx, 0, open * 0.98, w * 0.5, open * 0.42, "#ff8f98"),
    );
    line(ctx, shape, ink, 2.6);
    for (const side of fangs) {
      const x = side * w * 0.46,
        y = dip * 0.36,
        fang = new Path2D();
      fang.moveTo(x - w * 0.15, y - 1);
      fang.quadraticCurveTo(x, y + open * 0.75, x + w * 0.02, y + open * 0.62);
      fang.quadraticCurveTo(x + w * 0.12, y + 3, x + w * 0.16, y - 1.5);
      fang.closePath();
      ctx.fillStyle = "#fffdf4";
      ctx.fill(fang);
      line(ctx, fang, ink, 1.2);
    }
  }
  const lips = new Path2D();
  lips.moveTo(-w, -dip * 0.42);
  lips.quadraticCurveTo(-w * 0.86, -dip * 0.1, -w * 0.76, 0);
  lips.quadraticCurveTo(0, dip * 1.12, w * 0.76, 0);
  lips.quadraticCurveTo(w * 0.86, -dip * 0.1, w, -dip * 0.42);
  line(ctx, lips, ink, 3);
  ctx.restore();
}
