import { mix } from "../fx-timing";
import {
  curveAt,
  limb,
  solidShape,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/** The legs of Hua Yun's dragon: short, tucked under its body where that
 *  comes low between two humps, three claws on each. */
const GOLD = { ink: 0x6a3606, base: 0xffc23a, shade: 0xe28a1c };
const CLAW = 0xfff6e2;
/** Where on the body, tail (0) to head (1), and which way each reaches. */
const LEGS = [
  { k: 0.33, reach: -0.5, far: true },
  { k: 0.4, reach: 0.35, far: false },
  { k: 0.68, reach: -0.35, far: true },
  { k: 0.75, reach: 0.5, far: false },
];

/** Whether the body at `k` has come to its way's end, where the cloud hides
 *  it: a leg or a fin there would stick out of it. */
export function arrived(s: Stage, at: Pt[], k: number) {
  const p = curveAt(at, k),
    end = at[at.length - 1]!;
  return Math.hypot(end.x - p.x, end.y - p.y) < 14 * s.u;
}

/** Under the body `at` (on the screen), `wide(k)` to each side of it. */
export function dragonLegs(
  g: G,
  s: Stage,
  at: Pt[],
  wide: (k: number) => number,
  t: number,
) {
  for (const { k, reach, far } of LEGS) {
    if (arrived(s, at, k)) continue;
    const from = curveAt(at, k),
      // They paddle as it flies.
      swing = reach + 0.28 * Math.sin(t * 9 + k * 20),
      p = turned({ x: from.x, y: from.y + wide(k) * 0.4 }, -swing, s.u),
      foot = p(0, 21);
    solidShape(
      g,
      limb([p(0, 0), p(-3, 11), foot], (q) => mix(6, 3.4, q) * s.u, 6),
      far ? GOLD.shade : GOLD.base,
      GOLD.ink,
      1.3 * s.u,
    );
    for (const a of [-0.8, 0, 0.8]) {
      const c = turned(foot, -swing * 0.4 + a, s.u);
      solidShape(
        g,
        [c(-2.6, -1), c(2.6, -1), c(0.6, 9)],
        CLAW,
        GOLD.ink,
        1.1 * s.u,
      );
    }
  }
}
