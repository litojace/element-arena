// Ink that boils: tongues of it climbing off his back instead of dripping
// down, and the beads they throw. Two sets take turns, so it never stands
// still. They come with the later chapters.
import { alpha, clamp, lerp, smooth } from "../kit/color";
import { dot, inside, ribbon, type Ctx, type Node } from "../kit/brush";
import { rim, topside, type Mass } from "../kit/mass";
import { VIEWS, type Pt, type Vec } from "../kit/view";
import { paintRunning } from "./gilt";
import { boundsOf, current, lightEdges, pour } from "./liquid";
import type { Materials } from "./palette";

export type BoilSet = "a" | "b";
/** A tongue: from which chapter, in which set, over which spot, how tall. */
export type Tongue = [from: 2 | 3, set: BoilSet, over: Vec, height: number];

/** How deep its root goes into the body, which is drawn over it. */
const ROOTED = 24;
const NODES = 24;
/** Where up a tongue gold starts to show, and where it has filled it. */
const GOLD: [number, number] = [0.25, 0.7];
/** They leave him on top, this far out at most: lower down they would stand clear of him. */
const SPREAD = 0.6;

/** One tongue from `at` up: a lick of ink, curling to a point. */
function paintTongue(
  ctx: Ctx,
  at: Pt,
  height: number,
  lean: number,
  m: Materials,
) {
  const root = 11 + height * 0.2,
    whole = height + ROOTED,
    curl = lean < 0 ? -1 : 1;
  const nodes: Node[] = Array.from({ length: NODES }, (_, i) => {
    const t = i / (NODES - 1);
    return {
      // Out, back in, and out again at the tip.
      x:
        at.x +
        lean * whole * 0.45 * t +
        curl * height * (0.2 * t ** 3 - 0.15 * Math.sin(t * Math.PI)),
      y: at.y + ROOTED - t * whole,
      // Drawn in below the surface too, or its corners stand clear of him.
      w: Math.max(
        0.5,
        root *
          (1 - t) ** 0.85 *
          (1 + 0.35 * t) *
          lerp(0.3, 1, smooth(0, ROOTED / whole, t)),
      ),
    };
  });
  const shape = ribbon(nodes),
    b = boundsOf(nodes);
  paintRunning(ctx, nodes, GOLD, m, (m) => {
    pour(ctx, shape, b, m);
    inside(ctx, shape, () =>
      current(ctx, nodes.slice(3, NODES - 4), root * 0.42, m, 0.95),
    );
    lightEdges(ctx, shape, b, m, 1.6);
  });
}

/** Where a view's tongues leave the body, by chapter and set. */
function tonguesIn(view: number, phase: number, body: Mass[], all: Tongue[]) {
  const V = VIEWS[view],
    edge = rim(body, V),
    { x0, x1 } = boundsOf(edge);
  return all
    .filter(([from]) => from <= phase)
    .map(([, set, over, height]) => {
      const middle = (x0 + x1) / 2,
        reach = ((x1 - x0) / 2) * SPREAD,
        at = topside(
          edge,
          middle + clamp(V.at(over).x - middle, -reach, reach),
        );
      return {
        set,
        at,
        height: phase === 3 ? height : height * 0.88,
        lean: (at.x - middle) / (x1 - x0),
      };
    });
}
export function paintBoil(
  ctx: Ctx,
  view: number,
  phase: number,
  set: BoilSet,
  body: Mass[],
  tongues: Tongue[],
  m: Materials,
) {
  for (const t of tonguesIn(view, phase, body, tongues))
    if (t.set === set) paintTongue(ctx, t.at, t.height, t.lean, m);
}
/** Where its beads leave him, per view: the tips of the last chapter's tongues. */
export const beadsFrom = (body: Mass[], tongues: Tongue[]): Pt[][] =>
  VIEWS.map((_, v) =>
    tonguesIn(v, 3, body, tongues).map(({ at, height, lean }) => ({
      x: at.x + lean * height * 0.45,
      y: at.y - height * 0.7,
    })),
  );
/** A bead of ink that climbs away from him, about (0, 0). */
export function paintBead(ctx: Ctx, m: Materials) {
  const r = 5,
    ball = new Path2D();
  ball.ellipse(0, 0, r, r * 1.2, 0, 0, Math.PI * 2);
  pour(ctx, ball, { x0: -r, y0: -r * 1.2, x1: r, y1: r * 1.2 }, m);
  lightEdges(ctx, ball, { x0: -r, y0: -r, x1: r, y1: r }, m, 0.9);
  dot(ctx, -r * 0.35, -r * 0.45, r * 0.26, r * 0.36, alpha(m.gloss, 0.95));
}
