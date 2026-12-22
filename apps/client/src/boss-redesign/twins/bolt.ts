// Lightning, drawn: a forked, jagged vein with its own soft light.
import { line, type Ctx } from "../kit/brush";
import { alpha, lerp, seeded } from "../kit/color";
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
  steps = 5,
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
  const forks = [1, 2, 3].map((i, n) => {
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
export function paintBolts(
  ctx: Ctx,
  bolts: Bolt[],
  glow: string,
  core: string,
) {
  const layers: [string, number][] = [
    [alpha(glow, 0.16), 6.5],
    [alpha(glow, 0.38), 3.4],
    [alpha(core, 0.95), 1.15],
  ];
  for (const [color, width] of layers)
    for (const { at, wide } of bolts) {
      const path = new Path2D();
      at.forEach((p, i) => (i ? path.lineTo(p.x, p.y) : path.moveTo(p.x, p.y)));
      line(ctx, path, color, width * wide);
    }
}
