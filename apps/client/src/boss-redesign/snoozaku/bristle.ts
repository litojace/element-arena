// Snoozaku's hackles: tufts of its own fur along the spine and shoulders, seen
// past the body's edge from every side. Short once it is annoyed; on end,
// once it is furious.
import { ribbon, type Ctx } from "../kit/brush";
import { clamp, lerp, seeded, smooth, tone } from "../kit/color";
import { middleOf, rim } from "../kit/mass";
import { surfaceAt } from "../kit/solid";
import { VIEWS } from "../kit/view";
import type { Materials } from "./palette";
import { BODY, saddle } from "./shape";
import type { Box } from "./body";

export const BRISTLE_BOX: Box = [-160, -190, 160, 20];

/** How long the fur stands in each chapter, and how far a hair strays. */
const FUR = {
  2: { long: 0.55, stray: 0.5 },
  3: { long: 1, stray: 0.4 },
};
export function paintBristle(
  ctx: Ctx,
  view: number,
  phase: 2 | 3,
  m: Materials,
) {
  const V = VIEWS[view],
    edge = rim(BODY, V),
    c = middleOf(BODY, V),
    rand = seeded(91 + view),
    ys = edge.map((p) => p.y),
    [top, low] = [Math.min(...ys), Math.max(...ys)];
  for (const { depth, tall } of [
    { depth: 0.2, tall: 1 },
    { depth: 0.55, tall: 0.75 },
  ])
    for (const p of edge) {
      // Tallest along the spine, dying away down the flanks.
      const high = smooth(lerp(top, low, 0.72), lerp(top, low, 0.1), p.y),
        long =
          (9 + 17 * high) * tall * lerp(0.7, 1.2, rand()) * FUR[phase].long;
      if (high < 0.05) continue;
      const out =
          Math.atan2(p.y - c.y, p.x - c.x) + (rand() - 0.5) * FUR[phase].stray,
        way = out + (view === 2 ? -0.35 : 0),
        root = { x: p.x - Math.cos(out) * 5, y: p.y - Math.sin(out) * 5 },
        at = (t: number, w: number) => ({
          x: root.x + Math.cos(way) * (long + 5) * t,
          y: root.y + Math.sin(way) * (long + 5) * t - 3 * t * t,
          w,
        }),
        near = surfaceAt(BODY, V, lerp(p.x, c.x, 0.04), lerp(p.y, c.y, 0.04)),
        ramp = saddle(near.p) > 0.5 ? m.saddle : m.fur;
      ctx.fillStyle = tone(
        ramp,
        clamp(depth + 0.38 * V.light(near.n) + (rand() - 0.5) * 0.25),
      );
      ctx.fill(ribbon([at(0, 3), at(0.4, 2.7), at(0.8, 1.2), at(1, 0.15)]));
    }
}
