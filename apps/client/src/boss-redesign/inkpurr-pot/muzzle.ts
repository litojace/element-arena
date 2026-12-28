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

/** How narrow a view shows his mouth. */
const SQUEEZE = [1, 0.84, 0.5];
/**
 * A cat's little fang, short and round at the tip, its root under the lip at
 * (x, y). As wide in every view, however narrow his mouth is there.
 */
function fang(ctx: Ctx, x: number, y: number, squeeze: number, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / squeeze, size);
  const tooth = path((p) => {
    p.moveTo(-3, 0);
    p.bezierCurveTo(-2.5, 3.6, -1.1, 7.8, 0, 7.8);
    p.bezierCurveTo(1.1, 7.8, 2.5, 3.6, 3, 0);
    p.closePath();
  });
  line(ctx, tooth, LINE, 1.8);
  ctx.fillStyle = "#fffdf4";
  ctx.fill(tooth);
  ctx.restore();
}
/** Two of them, set apart on the upper lip: all the teeth he has. */
function fangs(ctx: Ctx, apart: number, y: number, squeeze: number) {
  // In profile too there is room between them.
  const out = Math.max(apart, 5.2 / squeeze);
  for (const side of [-1, 1]) fang(ctx, side * out, y, squeeze);
}

const MOUTHS: Record<Mouth, (ctx: Ctx, squeeze: number) => void> = {
  smirk(ctx, squeeze) {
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
    // One tiny tip peeks out under his lip.
    fang(ctx, 13.5, 13, squeeze, 0.85);
    lips.moveTo(-24, 5.4);
    lips.bezierCurveTo(-21, 15, -6, 17, 0, 9.4);
    lips.bezierCurveTo(7, 17.6, 25, 14.6, 28, 2.2);
    line(ctx, lips, LINE, 3.4);
  },
  // All of it, from ear to ear.
  grin(ctx, squeeze) {
    const gap = path((p) => {
      p.moveTo(-26, 6);
      p.bezierCurveTo(-19, 14, -6, 14.6, 0, 9);
      p.bezierCurveTo(6, 14.6, 19, 14, 27, 5);
      p.bezierCurveTo(24, 24, 10, 30, 0, 30);
      p.bezierCurveTo(-10, 30, -23, 24, -26, 6);
    });
    open(ctx, gap, [0, 30, 14, 9]);
    fangs(ctx, 11, 12.4, squeeze);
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
  // One corner lifted.
  sneer(ctx) {
    shut(
      ctx,
      path((p) => {
        p.moveTo(-18, 17);
        p.bezierCurveTo(-11, 11.6, -5, 12, 0, 12.4);
        p.bezierCurveTo(7, 12.8, 12, 9.6, 22, 5.4);
      }),
    );
  },
  // A small mouth thrown wide open, its cheeks puffed, spitting ink.
  hiss(ctx, squeeze) {
    for (const side of [-1, 1])
      shut(
        ctx,
        path((p) => {
          p.moveTo(side * 20, 6);
          p.quadraticCurveTo(side * 28, 13, side * 22, 22);
        }),
      );
    const gap = path((p) => {
      p.moveTo(-15, 10);
      p.bezierCurveTo(-11, 6, -5, 6.4, 0, 9.4);
      p.bezierCurveTo(5, 6.4, 11, 6, 15, 10);
      p.bezierCurveTo(19, 24, 9, 34, 0, 34);
      p.bezierCurveTo(-9, 34, -19, 24, -15, 10);
    });
    open(ctx, gap, [0, 32, 9.5, 11]);
    fangs(ctx, 8.6, 8.2, squeeze);
    line(
      ctx,
      path((p) => {
        p.moveTo(0, 25);
        p.lineTo(0, 31);
      }),
      "#d9607a",
      1.6,
    );
    for (const { x, y, r } of [
      { x: -25, y: 33, r: 3.4 },
      { x: 24, y: 36, r: 2.8 },
      { x: 31, y: 28, r: 2 },
    ])
      paintDrop(ctx, { x, y }, r, 0.7);
  },
};
export function paintMuzzle(ctx: Ctx, view: number, mouth: Mouth) {
  const at = mouthAt(view);
  ctx.save();
  ctx.translate(at.x, at.y);
  // Turned from us, it shows narrower.
  ctx.scale(SQUEEZE[view], 1);
  paintNose(ctx);
  MOUTHS[mouth](ctx, SQUEEZE[view]);
  ctx.restore();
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
