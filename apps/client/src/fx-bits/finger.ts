import type { G } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";

/** One finger: from its root over its knuckle to its tip, and half its width
 * at each. */
export interface Finger {
  path: readonly [Pt, Pt, Pt];
  half: readonly [number, number, number];
}

/** A bent finger in the colour `g` fills with: two tapering joints that meet
 * in a round knuckle, `grow` wider all round for its edge. */
export function fillFinger(g: G, { path, half }: Finger, grow = 0) {
  for (const i of [0, 1]) {
    const from = path[i],
      to = path[i + 1],
      d = Math.hypot(to.x - from.x, to.y - from.y) || 1,
      nx = -(to.y - from.y) / d,
      ny = (to.x - from.x) / d,
      side = (p: Pt, w: number): Pt => ({ x: p.x + nx * w, y: p.y + ny * w }),
      a = half[i] + grow,
      b = half[i + 1] + grow;
    g.fillPoints(
      [side(from, a), side(to, b), side(to, -b), side(from, -a)],
      true,
    );
  }
  path.forEach((p, i) =>
    g.fillEllipse(p.x, p.y, (half[i] + grow) * 2, (half[i] + grow) * 2),
  );
}
