import { mixColour } from "../animation/colour-cycle";
import { hash, type G } from "../fx-kits";
import { GARDEN } from "./garden-tones";
import { leaf, type Pt } from "./solids";

/** The hedge round Mossloth's garden (overgrowth.ts), clump by clump. */
const { ink: INK, turf: TURF, leaf: LEAF, lit: LIT } = GARDEN;

/** The hedge is a low border: fighters walk over it, so it is no wall. */
const LOW = 0.6;

/** A clump's leaves: which way each points, how far out, and its tone. */
const LEAVES = [
  [-2.8, 0.7, 0],
  [-0.35, 0.7, 0],
  [0.75, 0.42, 0],
  [2.3, 0.42, 0],
  [-1.1, 0.72, 1],
  [-1.9, 0.76, 2],
  [-2.6, 0.36, 1],
] as const;
/** What shows between them: the leaves underneath, in one piece. */
const HEDGE_SHADE = mixColour(TURF, INK, 0.24);
const HEDGE_TONES = [
  mixColour(TURF, LEAF, 0.4),
  LEAF,
  mixColour(LEAF, LIT, 0.55),
];

/** Clump `n` of the hedge, its foot at (0, 0): leaves over their own shade. */
export function hedge(g: G, n: number, size: number) {
  const r = size * (0.92 + hash(n) * 0.24),
    y = -r * 0.7 * LOW;
  g.fillStyle(HEDGE_SHADE).fillEllipse(0, y, r * 2.05, r * 1.8 * LOW, 20);
  LEAVES.forEach(([turn, far, tone], i) => {
    const a = turn + (hash(n * 7 + i + 3) - 0.5) * 0.8,
      along = (d: number): Pt => ({
        x: Math.cos(a) * r * d,
        y: y + Math.sin(a) * r * 0.9 * d * LOW,
      });
    leaf(g, along(far - 0.62), along(far + 0.5), r * 0.3, HEDGE_TONES[tone], 1);
  });
}
/** Its ink edge, laid a step behind so it shows round the hedge only. */
export function hedgeEdge(g: G, size: number) {
  g.fillStyle(INK).fillEllipse(
    0,
    -size * 0.7 * LOW,
    size * 2.5,
    size * 2.2 * LOW,
    20,
  );
}
