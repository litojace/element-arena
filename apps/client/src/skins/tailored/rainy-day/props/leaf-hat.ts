import type { CharacterId } from "@arena/shared";
import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Fabric } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/**
 * A big leaf laid on the head for a hat: it rests on the crown and hangs over
 * at its edge, its tip to one side, the stem curling up behind.
 */
export interface LeafHat {
  head: CharacterId;
  green: Fabric;
  ink: string;
}
interface Lie {
  /** How far past the head it reaches on each side, and hangs there. */
  past: readonly [left: number, right: number];
  hangs: readonly [left: number, middle: number, right: number];
}
/** Its tip lies over its left ear: ahead in profile. */
const LIES: Record<RedesignView, Lie> = {
  down: { past: [15, 20], hangs: [69, 63, 79] },
  left: { past: [18, 14], hangs: [73, 63, 74] },
  up: { past: [20, 15], hangs: [79, 70, 69] },
};
const TOP = 39,
  WIDEST = 56;

export const leafHat = (
  k: Kit,
  dir: RedesignView,
  { head, green, ink }: LeafHat,
) => {
  const { past, hangs } = LIES[dir],
    [a, b] = sides(head, dir, WIDEST),
    left = a! - past[0],
    right = b! + past[1],
    middle = (a! + b!) / 2;
  const top: Pt = [middle, TOP];
  /** Its near edge, waved, from the viewer's left. */
  const edge = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1].map(
    (t, i, all): Pt => {
      const y =
        (1 - t) ** 2 * hangs[0] +
        2 * t * (1 - t) * (2 * hangs[1] - (hangs[0] + hangs[2]) / 2) +
        t ** 2 * hangs[2];
      const inner = i > 0 && i < all.length - 1;
      return [
        left + (right - left) * t,
        y + (inner ? (i % 2 ? -1.7 : 1.7) : 0),
      ];
    },
  );
  /** Over the crown: a low dome that comes down to each end. */
  const rise = (from: Pt, way: 1 | -1) =>
    [0.3, 0.62, 0.86].map((t): Pt => {
      const turn = (t * Math.PI) / 2,
        [x, y] = from;
      return [
        middle + (x - middle - way * 3) * Math.sin(turn),
        TOP + (y - TOP) * (1 - Math.cos(turn)) * 0.92,
      ];
    });
  const over: Pt[] = [
    edge[0],
    ...rise(edge[0], -1).reverse(),
    top,
    ...rise(edge[8], 1),
    edge[8],
  ];
  const lower = smooth(edge, false),
    shape = `${smooth(over, false)}L${smooth([...edge].reverse(), false).slice(1)}Z`;
  /** Veins from the stem out to the edge. */
  const veins = [0, 1, 3, 5, 7, 8]
    .map((i) => {
      const [x, y] = edge[i],
        [mx, my] = [(x + middle) / 2, Math.min(y, TOP + (y - TOP) * 0.32)];
      return `M${middle} ${TOP + 3}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${(y - 2).toFixed(1)}`;
    })
    .join("");
  const stem = `M${middle} ${TOP + 3}Q${middle + 1} ${TOP - 7} ${middle + 9} ${TOP - 11}`;
  return `<g data-hat="worn">${
    line(stem, ink, 6.2) +
    line(stem, green.base, 3.6) +
    line(stem, green.light, 1, 0.8) +
    k.form(
      shape,
      k.linear(
        "leaf",
        [left, TOP, right, 72],
        [
          [0, green.light],
          [0.4, green.base],
          [1, green.deep],
        ],
      ),
      line(veins, green.deep, 2.8, 0.55) +
        line(veins, green.light, 1.2, 0.85) +
        // Its edge turns down: a lit fold, then the shade below it.
        line(lower, green.deep, 6, 0.4) +
        line(lower, green.light, 1.6, 0.6),
    )
  }</g>`;
};
