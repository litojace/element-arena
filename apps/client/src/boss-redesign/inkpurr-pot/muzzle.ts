// His nose, his mouths and his whiskers.
import { dot, inside, line, ribbon, type Ctx } from "../kit/brush";
import type { Pt } from "../kit/view";
import type { Mouth } from "../inkpurr/face";
import { paintDrop } from "./drop";
import { onFace } from "./eyes";
import { LINE } from "./palette";

const DEEP = "#5c1030",
  TONGUE = "#ff8794",
  /** A shut line is drawn over a paler one, or it would be lost on ink. */
  LIP = "#a48cf5";

export const mouthAt = (view: number): Pt => {
  const { x, y } = onFace(view, 0, 147);
  return { x: x * [1, 1.06, 0.9][view], y: y + [3, 3, -1][view] };
};
const path = (draw: (p: Path2D) => void) => {
  const p = new Path2D();
  draw(p);
  return p;
};
function paintNose(ctx: Ctx) {
  // The nose: a small wet heart.
  const nose = new Path2D();
  nose.moveTo(0, 5);
  nose.bezierCurveTo(-3, 3.6, -7, 0.6, -5.4, -2);
  nose.bezierCurveTo(-4, -4.2, -1.2, -3.2, 0, -2.6);
  nose.bezierCurveTo(1.2, -3.2, 4, -4.2, 5.4, -2);
  nose.bezierCurveTo(7, 0.6, 3, 3.6, 0, 5);
  line(ctx, nose, LINE, 2.4);
  ctx.fillStyle = "#e0709c";
  ctx.fill(nose);
  dot(ctx, -2, -1.4, 1.7, 1, "#ffd6e4", -0.3);
}
function open(
  ctx: Ctx,
  shape: Path2D,
  tongue: [number, number, number, number],
) {
  ctx.fillStyle = DEEP;
  ctx.fill(shape);
  inside(ctx, shape, () => dot(ctx, ...tongue, TONGUE));
  line(ctx, shape, LINE, 2.4);
}
const shut = (ctx: Ctx, mark: Path2D) => {
  line(ctx, mark, LINE, 6);
  line(ctx, mark, LIP, 2.3);
};

const MOUTHS: Record<Mouth, (ctx: Ctx) => void> = {
  smirk(ctx) {
    // Wide, higher on one side, very pleased with itself.
    const gap = new Path2D(),
      lips = new Path2D();
    gap.moveTo(-13, 11.6);
    gap.quadraticCurveTo(-5, 15, 0, 9.6);
    gap.quadraticCurveTo(6, 16, 17, 10.2);
    gap.quadraticCurveTo(12, 22, 3, 21.6);
    gap.quadraticCurveTo(-8, 21, -13, 11.6);
    ctx.fillStyle = DEEP;
    ctx.fill(gap);
    inside(ctx, gap, () => dot(ctx, 3, 22, 9, 5.4, TONGUE));
    line(ctx, gap, LINE, 2.2);
    lips.moveTo(-24, 5.4);
    lips.bezierCurveTo(-21, 15, -6, 17, 0, 9.4);
    lips.bezierCurveTo(7, 17.6, 25, 14.6, 28, 2.2);
    line(ctx, lips, LINE, 3.4);
    fang(ctx, 11.5, 12.6, 1);
    fang(ctx, -9, 12.8, 0.72);
  },
  // All of it, from ear to ear.
  grin(ctx) {
    const gap = path((p) => {
      p.moveTo(-26, 6);
      p.bezierCurveTo(-19, 14, -6, 14.6, 0, 9);
      p.bezierCurveTo(6, 14.6, 19, 14, 27, 5);
      p.bezierCurveTo(24, 24, 10, 30, 0, 30);
      p.bezierCurveTo(-10, 30, -23, 24, -26, 6);
    });
    open(ctx, gap, [0, 30, 14, 9]);
    fang(ctx, 13.5, 12, 1.15);
    fang(ctx, -14, 12, 1.15);
  },
  // A gulp.
  o(ctx) {
    const gap = new Path2D();
    gap.ellipse(0, 17, 8.4, 9.6, 0, 0, Math.PI * 2);
    open(ctx, gap, [0, 25, 7, 5.4]);
  },
  wavy(ctx) {
    shut(
      ctx,
      path((p) => {
        p.moveTo(-17, 13);
        p.bezierCurveTo(-12, 6, -8, 8, -5.6, 13);
        p.bezierCurveTo(-3, 18, 2, 18, 5, 13);
        p.bezierCurveTo(8, 7, 13, 8, 17, 14);
      }),
    );
  },
  flat(ctx) {
    shut(
      ctx,
      path((p) => {
        p.moveTo(-11, 12.4);
        p.quadraticCurveTo(-5, 15.6, 0, 11.4);
        p.quadraticCurveTo(5, 15.6, 11, 12.4);
      }),
    );
  },
  // One corner lifted off its fang.
  sneer(ctx) {
    fang(ctx, 13, 9.6, 1.2);
    shut(
      ctx,
      path((p) => {
        p.moveTo(-18, 17);
        p.bezierCurveTo(-11, 11.6, -5, 12, 0, 12.4);
        p.bezierCurveTo(7, 12.8, 12, 9.6, 22, 5.4);
      }),
    );
  },
  // Lips drawn up, all four fangs out.
  hiss(ctx) {
    const gap = path((p) => {
      p.moveTo(-25, 11);
      p.bezierCurveTo(-18, 5, -8, 5.4, 0, 8.4);
      p.bezierCurveTo(8, 5.4, 18, 5, 25, 11);
      p.bezierCurveTo(23, 27, 11, 33, 0, 33);
      p.bezierCurveTo(-11, 33, -23, 27, -25, 11);
    });
    open(ctx, gap, [0, 32, 11.5, 8]);
    fang(ctx, 13, 7.4, 1.35);
    fang(ctx, -13.6, 7.4, 1.35);
    ctx.save();
    ctx.scale(1, -1);
    fang(ctx, 9, -30.4, 0.7);
    fang(ctx, -9.4, -30.4, 0.7);
    ctx.restore();
  },
};
export function paintMuzzle(ctx: Ctx, view: number, mouth: Mouth) {
  const at = mouthAt(view);
  ctx.save();
  ctx.translate(at.x, at.y);
  // Turned from us, it shows narrower.
  ctx.scale([1, 0.84, 0.5][view], 1);
  paintNose(ctx);
  MOUTHS[mouth](ctx);
  ctx.restore();
}
function fang(ctx: Ctx, x: number, y: number, k: number) {
  const p = new Path2D();
  p.moveTo(x - 3.4 * k, y - 0.6);
  p.quadraticCurveTo(x - 1.4 * k, y + 6 * k, x + 0.4 * k, y + 8.4 * k);
  p.quadraticCurveTo(x + 2.8 * k, y + 5 * k, x + 3.6 * k, y - 1.2);
  p.closePath();
  ctx.fillStyle = "#fffdf4";
  ctx.fill(p);
  line(ctx, p, LINE, 1.3);
}
/** A thread of ink from the cheek, with a bead run to its end. */
function paintWhisker(ctx: Ctx, a: Pt, b: Pt, c: Pt, bead: number) {
  const nodes = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14,
      u = 1 - t;
    return {
      x: u * u * a.x + 2 * u * t * b.x + t * t * c.x,
      y: u * u * a.y + 2 * u * t * b.y + t * t * c.y,
      w: 1.5 * Math.sin(Math.min(1, t * 5 + 0.12) * 1.57) * (1 - t * 0.7) + 0.2,
    };
  });
  const thread = ribbon(nodes);
  line(ctx, thread, LINE, 3);
  ctx.fillStyle = "#a48cf5";
  ctx.fill(thread);
  paintDrop(ctx, { x: c.x, y: c.y + bead * 0.7 }, bead, 0.7);
}
/** Where a side's whiskers grow in a view, if it shows them. */
export const whiskersAt = (view: number, side: number) => {
  const at = onFace(view, side * 0.92, 144);
  return at.facing > -0.12 ? at : undefined;
};
/** A side's two whiskers, about where they grow. */
export function paintWhiskers(ctx: Ctx, view: number, side: number) {
  const long = side > 0 ? [1, 0.62, 0][view] : [1, 1.04, 0.92][view];
  for (const [y, bend, x, drop, bead] of [
    [-5, -9, 52, -3, 2.8],
    [5, -2, 46, 11, 2.4],
  ])
    paintWhisker(
      ctx,
      { x: 0, y },
      { x: side * x * long * 0.55, y: y + bend },
      { x: side * x * long, y: y + drop },
      bead,
    );
}
