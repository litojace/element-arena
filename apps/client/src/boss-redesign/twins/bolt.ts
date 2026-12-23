// Lightning, drawn: a forked, jagged vein with its own soft light.
import type { Ctx } from "../kit/brush";
import { alpha, clamp, lerp, seeded } from "../kit/color";
import type { Pt } from "../kit/view";

export interface Bolt {
  at: Pt[];
  wide: number;
}
/** From one point to another, broken where it hesitates. */
export function jagged(
  from: Pt,
  to: Pt,
  random: () => number,
  bend = 0.26,
  steps = 7,
): Pt[] {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps,
      off = i && i < steps ? (random() - 0.5) * 2 * bend : 0;
    return {
      x: lerp(from.x, to.x, t) - dy * off,
      y: lerp(from.y, to.y, t) + dx * off,
    };
  });
}
/** A bolt and the forks that leave it. */
export function forked(from: Pt, to: Pt, seed: number, wide = 1): Bolt[] {
  const random = seeded(seed),
    trunk = jagged(from, to, random),
    long = Math.hypot(to.x - from.x, to.y - from.y);
  const forks = [2, 3, 5].map((i, n) => {
    const a =
      Math.atan2(to.y - from.y, to.x - from.x) +
      (n % 2 ? 1 : -1) * lerp(0.6, 1.1, random());
    const l = long * lerp(0.28, 0.5, random()),
      at = trunk[i];
    return {
      at: jagged(
        at,
        { x: at.x + Math.cos(a) * l, y: at.y + Math.sin(a) * l },
        random,
        0.3,
        3,
      ),
      wide: wide * 0.6,
    };
  });
  return [{ at: trunk, wide }, ...forks];
}
/** `rooted`: they start at their full width, on what they leap from. */
export function paintBolts(
  ctx: Ctx,
  bolts: Bolt[],
  glow: string,
  core: string,
  rooted = false,
) {
  const layers: [string, number][] = [
    [alpha(glow, 0.2), 6.5],
    [alpha(glow, 0.75), 3.2],
    [alpha(core, 1), 1.4],
  ];
  for (const [color, width] of layers) {
    ctx.fillStyle = color;
    for (const { at, wide } of bolts)
      ctx.fill(tapered(at, width * wide, rooted));
  }
}
/**
 * Along a bolt, at its full width by the second bend and to a point at each
 * end; a rooted one is widest where it starts and thins all the way.
 */
function tapered(at: Pt[], width: number, rooted: boolean) {
  const last = at.length - 1,
    sides = at.map((p, i) => {
      const before = at[Math.max(0, i - 1)],
        after = at[Math.min(last, i + 1)],
        long = Math.hypot(after.x - before.x, after.y - before.y) || 1,
        full = rooted
          ? 1.5 * (1 - i / last) + 0.1
          : clamp(Math.min(i, last - i) * 0.6 + 0.12),
        half = (width / 2) * full;
      return {
        p,
        x: (-(after.y - before.y) / long) * half,
        y: ((after.x - before.x) / long) * half,
      };
    }),
    path = new Path2D();
  for (const { p, x, y } of sides) path.lineTo(p.x + x, p.y + y);
  for (const { p, x, y } of [...sides].reverse()) path.lineTo(p.x - x, p.y - y);
  path.closePath();
  return path;
}
