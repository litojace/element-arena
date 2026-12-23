import { rounded } from "../ultimate-fx/rounded";
import type { Pt } from "../ultimate-fx/solids";

/** One finger: from its root over its knuckle to its tip, and half its width
 * at each. */
export interface Finger {
  path: readonly [Pt, Pt, Pt];
  half: readonly [number, number, number];
}

/** A bent finger's rounded outline, `grow` wider all round for its edge. */
export function fingerOutline({ path, half }: Finger, grow = 0): Pt[] {
  const [root, knuckle, tip] = path,
    way = (a: Pt, b: Pt): Pt => {
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return { x: (b.x - a.x) / d, y: (b.y - a.y) / d };
    },
    first = way(root, knuckle),
    last = way(knuckle, tip),
    bend = way({ x: 0, y: 0 }, { x: first.x + last.x, y: first.y + last.y }),
    side = (p: Pt, along: Pt, w: number): Pt => ({
      x: p.x - along.y * w,
      y: p.y + along.x * w,
    }),
    w = half.map((h) => h + grow),
    end = {
      x: tip.x + last.x * w[2],
      y: tip.y + last.y * w[2],
    };
  return rounded(
    [
      side(root, first, w[0]),
      side(knuckle, bend, w[1]),
      side(tip, last, w[2]),
      end,
      side(tip, last, -w[2]),
      side(knuckle, bend, -w[1]),
      side(root, first, -w[0]),
    ],
    2,
  );
}
