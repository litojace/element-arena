import { mixColour } from "../animation/colour-cycle";
import type { Fx } from "../fx-engine";
import { hash, type G } from "../fx-kits";
import { StillDrawings } from "../graphics-list/still-drawings";
import { GARDEN } from "./garden-tones";
import { leaf, type Pt } from "./solids";

/** The hedge round Mossloth's garden (overgrowth.ts), clump by clump. */
const { ink: INK, turf: TURF, leaf: LEAF, lit: LIT } = GARDEN;

/** The hedge is a low border: fighters walk over it, so it is no wall. */
export const LOW = 0.6;
/** Its clumps, two sizes of it, High's and Low's. */
const stills = new StillDrawings<string>(200);
const HERE: Pt = { x: 0, y: 0 };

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

/** A clump of the hedge: leaves over its own shade, its foot near the edge. */
export function hedge(
  g: G,
  at: Pt,
  n: number,
  size: number,
  up: number,
  alpha = 1,
) {
  const r = size * (0.92 + hash(n) * 0.24),
    y = at.y - r * 0.7 * up;
  g.fillStyle(HEDGE_SHADE, alpha).fillEllipse(
    at.x,
    y,
    r * 2.05,
    r * 1.8 * up,
    20,
  );
  LEAVES.forEach(([turn, far, tone], i) => {
    const a = turn + (hash(n * 7 + i + 3) - 0.5) * 0.8,
      along = (d: number): Pt => ({
        x: at.x + Math.cos(a) * r * d,
        y: y + Math.sin(a) * r * 0.9 * d * up,
      });
    leaf(
      g,
      along(far - 0.62),
      along(far + 0.5),
      r * 0.3,
      HEDGE_TONES[tone],
      alpha,
    );
  });
}
/** Its ink edge, laid a step behind so it shows round the hedge only. */
export function hedgeEdge(
  g: G,
  at: Pt,
  size: number,
  up: number,
  alpha: number,
) {
  g.fillStyle(INK, alpha).fillEllipse(
    at.x,
    at.y - size * 0.7 * up,
    size * 2.5,
    size * 2.2 * up,
    20,
  );
}

/**
 * A clump and its ink edge, drawn once: still where they stand grown, and on
 * Low stretched to the size they have on their way up and down.
 */
export function stillHedge(
  fx: Fx,
  at: Pt,
  n: number,
  size: number,
  alpha: number,
  wider = 1,
  higher = 1,
) {
  stills.put(
    fx.stand(at.y - 16),
    `edge ${size}`,
    at.x,
    at.y,
    alpha,
    (g, alpha) => hedgeEdge(g, HERE, size, LOW, alpha),
    { wider, higher },
  );
  stills.put(
    fx.stand(at.y),
    `hedge ${n} ${size}`,
    at.x,
    at.y,
    alpha,
    (g, alpha) => hedge(g, HERE, n, size, LOW, alpha),
    { wider, higher },
  );
}
