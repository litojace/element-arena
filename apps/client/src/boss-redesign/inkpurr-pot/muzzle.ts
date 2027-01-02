// His nose, his mouths and his whiskers.
import { bentPath, shownAt, type Bend, type BentPath } from "../kit/bent";
import { dot, inside, line, ribbon, type Ctx } from "../kit/brush";
import type { Pt } from "../kit/view";
import type { Mouth } from "../inkpurr/face";
import { paintDrop } from "./drop";
import { onFace, YAWS } from "./eyes";
import { LINE } from "./palette";

const DEEP = "#5c1030",
  TONGUE = "#ff8794",
  /** A shut line is drawn over a paler one, or it would be lost on ink. */
  LIP = "#a48cf5";

/** His muzzle stands out of his round face, so it leads as he turns: where its
 *  middle is, as measured in Blender (scripts/boss-redesign/face-blender). */
const LEADS = [1, 1.12, 1.07];
export const mouthAt = (view: number): Pt => {
  const { x, y } = onFace(view, 0, 147);
  return { x: x * LEADS[view], y: y + 3 };
};
/** How round his muzzle is under his mouth. */
const MUZZLE = { x: 44, z: 40 };
/** His mouth goes round it as his face turns: straight on, it is flat. */
const bendIn = (view: number): Bend | undefined => {
  if (!view) return undefined;
  const [c, s] = [Math.cos(YAWS[view]), Math.sin(YAWS[view])];
  return ({ x, y }) => ({
    x: x * c + MUZZLE.z * s * (Math.sqrt(1 - (x / MUZZLE.x) ** 2) - 1),
    y,
  });
};
/** What a mouth is drawn with: the page, and how it bends in this view. */
interface Pen {
  ctx: Ctx;
  bend?: Bend;
}
const path = ({ bend }: Pen, draw: (p: BentPath) => void) =>
  bentPath(bend, draw);
/** A soft round inside his mouth. */
function tongueIn(
  { ctx, bend }: Pen,
  [x, y, rx, ry]: [number, number, number, number],
) {
  const at = bend?.({ x, y }) ?? { x, y };
  dot(ctx, at.x, at.y, rx * shownAt(bend, { x, y }), ry, TONGUE);
}
function paintNose(pen: Pen) {
  const { ctx } = pen,
    narrow = shownAt(pen.bend, { x: 0, y: 0 });
  // The nose: a small wet heart.
  const nose = path(pen, (p) => {
    p.moveTo(0, 5);
    p.bezierCurveTo(-3, 3.6, -7, 0.6, -5.4, -2);
    p.bezierCurveTo(-4, -4.2, -1.2, -3.2, 0, -2.6);
    p.bezierCurveTo(1.2, -3.2, 4, -4.2, 5.4, -2);
    p.bezierCurveTo(7, 0.6, 3, 3.6, 0, 5);
  });
  line(ctx, nose, LINE, 2.4);
  ctx.fillStyle = "#e0709c";
  ctx.fill(nose);
  dot(ctx, -2 * narrow, -1.4, 1.7 * narrow, 1, "#ffd6e4", -0.3);
}
function open(
  pen: Pen,
  shape: Path2D,
  tongue: [number, number, number, number],
) {
  const { ctx } = pen;
  ctx.fillStyle = DEEP;
  ctx.fill(shape);
  inside(ctx, shape, () => tongueIn(pen, tongue));
  line(ctx, shape, LINE, 2.4);
}
const shut = ({ ctx }: Pen, mark: Path2D) => {
  line(ctx, mark, LINE, 6);
  line(ctx, mark, LIP, 2.3);
};

/**
 * A cat's little fang, short and round at the tip, its root under the lip at
 * (x, y) of the flat mouth. As wide in every view, however narrow his mouth is.
 */
function fang({ ctx, bend }: Pen, x: number, y: number, size = 1) {
  const root = bend?.({ x, y }) ?? { x, y };
  ctx.save();
  ctx.translate(root.x, root.y);
  ctx.scale(size, size);
  const tooth = bentPath(undefined, (p) => {
    p.moveTo(-3, 0);
    p.bezierCurveTo(-2.9, 3, -2.2, 5.8, 0, 5.8);
    p.bezierCurveTo(2.2, 5.8, 2.9, 3, 3, 0);
    p.closePath();
  });
  line(ctx, tooth, LINE, 1.8);
  ctx.fillStyle = "#fffdf4";
  ctx.fill(tooth);
  ctx.restore();
}
/** Two of them, set apart on the upper lip: all the teeth he has. */
function fangs(pen: Pen, apart: number, y: number) {
  for (const side of [-1, 1]) fang(pen, side * apart, y);
}

const MOUTHS: Record<Mouth, (pen: Pen) => void> = {
  smirk(pen) {
    // Wide, higher on one side, very pleased with itself.
    const { ctx } = pen,
      gap = path(pen, (p) => {
        p.moveTo(-13, 11.6);
        p.quadraticCurveTo(-5, 15, 0, 9.6);
        p.quadraticCurveTo(6, 16, 17, 10.2);
        p.quadraticCurveTo(12, 22, 3, 21.6);
        p.quadraticCurveTo(-8, 21, -13, 11.6);
      }),
      lips = path(pen, (p) => {
        p.moveTo(-24, 5.4);
        p.bezierCurveTo(-21, 15, -6, 17, 0, 9.4);
        p.bezierCurveTo(7, 17.6, 25, 14.6, 28, 2.2);
      });
    ctx.fillStyle = DEEP;
    ctx.fill(gap);
    inside(ctx, gap, () => tongueIn(pen, [3, 22, 9, 5.4]));
    line(ctx, gap, LINE, 2.2);
    // One tiny tip peeks out under his lip.
    fang(pen, 13.5, 13, 0.85);
    line(ctx, lips, LINE, 3.4);
  },
  // All of it, from ear to ear.
  grin(pen) {
    const gap = path(pen, (p) => {
      p.moveTo(-26, 6);
      p.bezierCurveTo(-19, 14, -6, 14.6, 0, 9);
      p.bezierCurveTo(6, 14.6, 19, 14, 27, 5);
      p.bezierCurveTo(24, 24, 10, 30, 0, 30);
      p.bezierCurveTo(-10, 30, -23, 24, -26, 6);
    });
    open(pen, gap, [0, 30, 14, 9]);
    fangs(pen, 11, 12.4);
  },
  // A gulp.
  o(pen) {
    const gap = path(pen, (p) => p.round(0, 17, 8.4, 9.6));
    open(pen, gap, [0, 25, 7, 5.4]);
  },
  wavy(pen) {
    shut(
      pen,
      path(pen, (p) => {
        p.moveTo(-17, 13);
        p.bezierCurveTo(-12, 6, -8, 8, -5.6, 13);
        p.bezierCurveTo(-3, 18, 2, 18, 5, 13);
        p.bezierCurveTo(8, 7, 13, 8, 17, 14);
      }),
    );
  },
  flat(pen) {
    shut(
      pen,
      path(pen, (p) => {
        p.moveTo(-11, 12.4);
        p.quadraticCurveTo(-5, 15.6, 0, 11.4);
        p.quadraticCurveTo(5, 15.6, 11, 12.4);
      }),
    );
  },
  // One corner lifted.
  sneer(pen) {
    shut(
      pen,
      path(pen, (p) => {
        p.moveTo(-18, 17);
        p.bezierCurveTo(-11, 11.6, -5, 12, 0, 12.4);
        p.bezierCurveTo(7, 12.8, 12, 9.6, 22, 5.4);
      }),
    );
  },
  // A small mouth thrown wide open, its cheeks puffed, spitting ink.
  hiss(pen) {
    const { ctx } = pen;
    for (const side of [-1, 1])
      shut(
        pen,
        path(pen, (p) => {
          p.moveTo(side * 20, 6);
          p.quadraticCurveTo(side * 28, 13, side * 22, 22);
        }),
      );
    const gap = path(pen, (p) => {
      p.moveTo(-15, 10);
      p.bezierCurveTo(-11, 6, -5, 6.4, 0, 9.4);
      p.bezierCurveTo(5, 6.4, 11, 6, 15, 10);
      p.bezierCurveTo(19, 24, 9, 34, 0, 34);
      p.bezierCurveTo(-9, 34, -19, 24, -15, 10);
    });
    open(pen, gap, [0, 32, 9.5, 11]);
    fangs(pen, 8.6, 8.2);
    line(
      ctx,
      path(pen, (p) => {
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
      paintDrop(ctx, pen.bend?.({ x, y }) ?? { x, y }, r, 0.7);
  },
};
export function paintMuzzle(ctx: Ctx, view: number, mouth: Mouth) {
  const at = mouthAt(view);
  ctx.save();
  ctx.translate(at.x, at.y);
  const pen = { ctx, bend: bendIn(view) };
  paintNose(pen);
  MOUTHS[mouth](pen);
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
