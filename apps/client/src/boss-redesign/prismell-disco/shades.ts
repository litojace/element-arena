// Its sunglasses, two pink hearts on one bridge: worn low, so it can look
// over them at you, and pushed up when even it can't bear its own shine.
import { inside, line, linear, through, type Ctx } from "../kit/brush";
import { fromBehind } from "./views";
import { add, DEG, vec, type Pt } from "../kit/view";
import { HEAD_VIEWS } from "../prismell/shape";
import { heartOf } from "./heart";
import { LINE, SHADES } from "./palette";
import { eyeOf, SLID, type Side } from "./solids";

const FRAME = 22,
  LENS = 17;
/** How far before the eye's middle a lens is worn, and how far below or above. */
const WORN = { ahead: 20, low: -21, up: 0 };
/** A lens's size, and how much of its width shows from behind, by view. */
const SIZED = { wide: 1.1, high: 0.92 },
  BEHIND: Record<number, number> = { 3: 0.86, 4: 1.1 };

/** How far round its glasses are, as its eyes: back toward us by this much. */
const backBy = (view: number) => (SLID[view] ?? 0) * DEG;
const lensAt = (view: number, side: Side, up: number): Pt =>
  HEAD_VIEWS[view].at(
    add(
      eyeOf(side),
      vec(
        -Math.sin(backBy(view)) * WORN.ahead,
        up,
        Math.cos(backBy(view)) * WORN.ahead,
      ),
    ),
  );
const between = (a: Pt, b: Pt): Pt => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});
/** The middle of the pair on its head, worn low or pushed up. */
export const shadesAt = (view: number, worn: "low" | "up") =>
  between(
    ...(([1, -1] as const).map((side) => lensAt(view, side, WORN[worn])) as [
      Pt,
      Pt,
    ]),
  );
/** A lens about the middle of the pair. */
function lensFrom(view: number, side: Side): Pt {
  const at = lensAt(view, side, 0),
    mid = between(lensAt(view, 1, 0), lensAt(view, -1, 0));
  return { x: at.x - mid.x, y: at.y - mid.y };
}

function paintLens(ctx: Ctx, hot: boolean, behind: boolean) {
  const frame = heartOf(FRAME),
    lens = heartOf(LENS),
    glass = hot ? SHADES.hotLens : SHADES.lens;
  line(ctx, frame, LINE, 4.2);
  ctx.fillStyle = linear(ctx, { x: -17, y: -20 }, { x: 14, y: 20 }, [
    [0, SHADES.frame[0]],
    [0.4, SHADES.frame[1]],
    [1, SHADES.frame[2]],
  ]);
  ctx.fill(frame);
  line(ctx, lens, SHADES.edge, 1.8);
  ctx.fillStyle = linear(ctx, { x: 0, y: -17 }, { x: 0, y: 17 }, [
    [0, glass[0]],
    [0.55, glass[1]],
    [1, glass[2]],
  ]);
  ctx.fill(lens);
  if (behind) return;
  inside(ctx, lens, () => {
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    for (const [x, wide] of [
      [-12.6, 4.2],
      [-5.6, 1.6],
    ]) {
      const streak = new Path2D();
      for (const [px, py] of [
        [x, 8],
        [x + 12, -17],
        [x + 12 + wide, -17],
        [x + wide, 10],
      ])
        streak.lineTo(px, py);
      streak.closePath();
      ctx.fill(streak);
    }
  });
}
function place(ctx: Ctx, view: number, side: Side, paint: () => void) {
  const { x, y } = lensFrom(view, side);
  ctx.save();
  ctx.translate(x, y);
  if (fromBehind(view)) {
    ctx.rotate(0.08 * Math.sign(x || 1));
    ctx.scale(BEHIND[view], SIZED.high);
  } else {
    // Flat, and as far round as its eyes.
    const a = backBy(view),
      { turn } = HEAD_VIEWS[view],
      // Upright on the screen from the front, on the head.
      tall = HEAD_VIEWS[0].turn(vec(0, 1, 0)).y,
      back = HEAD_VIEWS[0].turn(vec(0, 0, 1)).y,
      across = turn(vec(Math.cos(a), 0, Math.sin(a))),
      up = turn(vec(-Math.sin(a) * back, tall, Math.cos(a) * back));
    ctx.transform(across.x, -across.y, -up.x, up.y, 0, 0);
    ctx.rotate(0.08 * side);
    ctx.scale(SIZED.wide, SIZED.high);
  }
  paint();
  ctx.restore();
}
const bar = (ctx: Ctx, points: Pt[], wide: number) => {
  const shape = through(points);
  line(ctx, shape, LINE, wide + 4);
  line(ctx, shape, SHADES.frame[1], wide);
};
/** The lens further from us with the bridge, or the near one with its arm. */
export function paintShades(
  ctx: Ctx,
  view: number,
  which: "near" | "far",
  hot: boolean,
) {
  // The side turned to us is its right, on the viewer's left (kit/view.ts).
  const side: Side = which === "near" ? -1 : 1,
    behind = fromBehind(view);
  const [a, b] = [lensFrom(view, -1), lensFrom(view, 1)];
  if (which === "far") {
    // The bridge, under both lenses.
    const along = (t: number, up: number): Pt => ({
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t - up,
    });
    bar(ctx, [along(0.2, 5), along(0.5, 11), along(0.8, 5)], 4.2);
  } else if (view === 1 || view === 2)
    // Its arm, back round the eye it hangs on.
    bar(
      ctx,
      [
        { x: a.x - 6, y: a.y - 4 },
        { x: a.x - (view === 2 ? 22 : 17), y: a.y - 7 },
        { x: a.x - (view === 2 ? 33 : 25), y: a.y - 6 },
      ],
      3,
    );
  place(ctx, view, side, () => paintLens(ctx, hot, behind));
}
