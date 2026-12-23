import type { Pt } from "./ground-arc";

/**
 * A crescent blade lying on the ground, sweeping round a fighter: Goldmend's
 * Shadow strike (goldmend-fx.ts). It is a filled shape, pointed at its head
 * and at its tail, and every point of it lies on the ground's plane. It was
 * seven thick lines from the inner edge to the outer: a line has flat ends
 * and a width that doesn't lie down with the floor, so the pale first one
 * was a plain rectangle beside the fighter's ring (22 Dec).
 *
 * Its light fades toward its tail by whole crescents laid over each other,
 * all from the one head, each shorter than the last. Bands set edge to edge
 * would leave a hairline between them on a stage's 2D canvas.
 */

/** How far round the blade reaches from its head to its tail (radians). */
export const BLADE_LENGTH = 1.12;
/** Its edges at the belly, as shares of the radius it sweeps at: a little
 *  past the ring it runs along, and well inside it. */
const OUTER = 1.1,
  INNER = 0.62;
/** Where its two points lie, between those edges. */
const SPINE = 0.96;
/** Points along each edge of a whole crescent. */
const STEPS = 12;

interface Layer {
  /** Shares of the blade's length and of its depth. */
  length: number;
  depth: number;
  alpha: number;
  core: boolean;
}
/** From the bottom up: the blade's own color, then its white-hot core. */
const LAYERS: readonly Layer[] = [
  { length: 1, depth: 1, alpha: 0.4, core: false },
  { length: 0.78, depth: 0.95, alpha: 0.45, core: false },
  { length: 0.56, depth: 0.9, alpha: 0.6, core: false },
  { length: 0.62, depth: 0.42, alpha: 0.5, core: true },
  { length: 0.42, depth: 0.42, alpha: 0.9, core: true },
];

/** One piece of the blade: a closed outline in one color. */
export interface BladePiece {
  points: Pt[];
  alpha: number;
  /** Part of the white-hot core, over the blade's own color. */
  core: boolean;
  /** On the ground's near half: in front of the fighter. */
  front: boolean;
}

/** The blade's depth `u` of the way from its head (0) to its tail (1): the
 *  belly is a quarter of the way back. */
const depthAt = (u: number) => Math.sin(Math.PI * Math.sqrt(u));

/** Where a crescent from `head` back over `reach` radians crosses the
 *  ground's side points, and its two ends (shares of its length, in order). */
function cuts(head: number, reach: number): number[] {
  const inside: number[] = [];
  for (
    let side = Math.floor(head / Math.PI);
    side * Math.PI > head - reach;
    side--
  ) {
    const u = (head - side * Math.PI) / reach;
    if (u > 0) inside.push(u);
  }
  return [0, ...inside, 1];
}

/**
 * The blade with its head at angle `head` (radians round the fighter, π/2
 * toward the camera), `length` radians long, sweeping `radius` out. `at`
 * places an angle and a radius on the ground. Each crescent is cut where it
 * passes the fighter's sides, its far part behind and its near part in front.
 */
export function crescentBlade(
  head: number,
  length: number,
  radius: number,
  at: (angle: number, radius: number) => Pt,
): BladePiece[] {
  if (length <= 0) return [];
  return LAYERS.flatMap((layer) => {
    const reach = length * layer.length,
      ends = cuts(head, reach);
    return ends.slice(1).map((to, i) => {
      const from = ends[i],
        steps = Math.max(2, Math.ceil(STEPS * (to - from)));
      const outer: Pt[] = [],
        inner: Pt[] = [];
      for (let step = 0; step <= steps; step++) {
        const u = from + ((to - from) * step) / steps,
          angle = head - u * reach,
          deep = layer.depth * depthAt(u);
        outer.push(at(angle, radius * (SPINE + (OUTER - SPINE) * deep)));
        inner.unshift(at(angle, radius * (SPINE - (SPINE - INNER) * deep)));
      }
      return {
        points: [...outer, ...inner],
        alpha: layer.alpha,
        core: layer.core,
        front: Math.sin(head - ((from + to) / 2) * reach) > 0,
      };
    });
  });
}
