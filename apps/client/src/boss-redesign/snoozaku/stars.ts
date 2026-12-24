// The stars that wake in Snoozaku's coat, a few in the second chapter and a
// whole sky of them, joined into constellations, in the last.
import { dot, line, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import { depthAt } from "../kit/solid";
import { VIEWS, unit, vec, type Vec } from "../kit/view";
import type { Materials } from "./palette";
import { BODY, saddle } from "./shape";

const MIDDLE = vec(0, 62, -12);
/** Out from the body's middle, spread evenly over its upper part. */
const WAYS = Array.from({ length: 26 }, (_, i) => {
  const y = 0.92 - (i / 25) * 1.05,
    r = Math.sqrt(1 - y * y),
    a = i * 2.39996 + 0.7;
  return unit(vec(Math.cos(a) * r, y, Math.sin(a) * r * 1.3));
});
function onCoat(d: Vec) {
  let [inner, outer] = [10, 150];
  const at = (r: number) =>
    vec(MIDDLE.x + d.x * r, MIDDLE.y + d.y * r, MIDDLE.z + d.z * r);
  for (let i = 0; i < 16; i++) {
    const mid = (inner + outer) / 2;
    if (depthAt(BODY, at(mid)).depth >= 1) inner = mid;
    else outer = mid;
  }
  const p = at(inner);
  return { p, n: depthAt(BODY, p).out, cream: saddle(p) > 0.4 };
}
const PLACES = WAYS.map(onCoat);

export function paintStars(ctx: Ctx, view: number, phase: 2 | 3, m: Materials) {
  const V = VIEWS[view],
    shown = PLACES.filter((_, i) => phase === 3 || i % 3 === 0)
      .map(({ p, n, cream }, i) => ({
        ...V.at(p),
        facing: V.turn(n).z,
        cream,
        i,
      }))
      .filter((s) => s.facing > 0.2);
  if (phase === 3)
    shown.forEach((a, i) => {
      const next = shown
        .slice(i + 1)
        .sort(
          (p, q) =>
            Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y),
        )[0];
      if (!next || Math.hypot(next.x - a.x, next.y - a.y) > 42) return;
      const thread = new Path2D();
      thread.moveTo(a.x, a.y);
      thread.lineTo(next.x, next.y);
      const color = a.cream || next.cream ? m.iris[2] : m.spark;
      line(ctx, thread, alpha(color, 0.16), 3.2);
      line(ctx, thread, alpha(color, 0.7), 0.9);
    });
  for (const { x, y, facing, cream, i } of shown) {
    const r =
        (phase === 3 ? 6.2 : 5.4) * (i % 3 ? 0.72 : 1) * (0.5 + 0.5 * facing),
      // Gold on the lavender, violet on the cream: each shows on its own.
      [halo, star] = cream ? [m.iris[3], m.iris[2]] : [m.gold[2], m.spark];
    wash(ctx, x, y, r * 2.2, r * 2.2, alpha(halo, 0.55), alpha(halo, 0));
    sparkle(ctx, x, y, r, star);
    dot(ctx, x, y, r * 0.24, r * 0.24, m.gleam);
  }
}
/** A four-pointed glint. */
export function sparkle(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  const p = new Path2D();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2,
      d = i % 2 ? r * 0.24 : r;
    if (i) p.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    else p.moveTo(x, y - d);
  }
  p.closePath();
  ctx.fillStyle = color;
  ctx.fill(p);
}
