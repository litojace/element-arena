// The lights in Tidelotl's skin once it is furious: rows of spots that glow
// from its brow over its back, as a deep-water creature's do.
import { dot, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import { byGill } from "./gills";
import { DEG, unit, vec, type Vec } from "../kit/view";
import type { Materials } from "./palette";
import { skinAlong } from "./place";
import { HEAD_VIEWS } from "./shape";

/** Each row: how far out to the side it runs, from where to where over the head. */
const ROWS: [out: number, from: number, to: number, count: number][] = [
  [0.24, 62, 158, 7],
  [0.62, 46, 166, 9],
  [1.15, 20, 160, 8],
];
const SPOTS: { p: Vec; n: Vec; r: number }[] = ROWS.flatMap(
  ([out, from, to, count], row) =>
    Array.from({ length: count }, (_, i) => {
      const a = (from + ((to - from) * i) / (count - 1)) * DEG;
      return [1, -1].map((side) => ({
        ...skinAlong(
          unit(
            vec(
              side * out * (0.75 + 0.25 * Math.sin(a)),
              Math.sin(a) * (row === 2 ? 0.55 : 1),
              Math.cos(a),
            ),
          ),
        ),
        r: 3.4 - row * 0.4 + (i % 2) * 0.9,
      }));
    }).flat(),
);

export function paintAglow(ctx: Ctx, view: number, m: Materials) {
  const V = HEAD_VIEWS[view];
  ctx.save();
  // On its skin only: past its edge their glow would be outlined.
  ctx.globalCompositeOperation = "source-atop";
  for (const { p, n, r } of SPOTS) {
    const near = V.turn(n).z;
    if (near < 0.12) continue;
    const { x, y } = V.at(p);
    // None in a gill's collar.
    if (byGill(view, x, y)) continue;
    const flat = 0.55 + 0.45 * near;
    wash(
      ctx,
      x,
      y,
      r * 2.7,
      r * 2.7 * flat,
      alpha(m.glow, 0.5),
      alpha(m.glow, 0),
    );
    dot(ctx, x, y, r, r * flat, alpha(m.glow, 0.95));
    dot(
      ctx,
      x - r * 0.15,
      y - r * 0.2,
      r * 0.55,
      r * 0.5 * flat,
      alpha(m.gleam, 0.95),
    );
  }
  ctx.restore();
}
