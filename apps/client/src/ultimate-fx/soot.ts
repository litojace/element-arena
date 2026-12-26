import { TAU, type G } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import { onRing, type Pt } from "./solids";

/**
 * Soot in the floor: a torn patch, thin at its edge and darker toward its
 * middle, so it is part of the floor and not a plate on it. It is one skin
 * whose alpha runs, where layer upon layer would paint its middle again for
 * each of them.
 */

/** The way out from its middle in which each point of a ring lies. */
const WAYS = 24;
/** A share of a side too small to see. */
const HAIR = 1e-9;

/** One ring round its middle, outermost first. */
interface Ring {
  points: Pt[];
  /** How dark the soot is there. */
  alpha: number;
}
export type Soot = Ring[];

/** How far `edge` (star-shaped, round the origin) reaches at angle `a`. */
function reach(edge: Pt[], a: number) {
  const { x: dx, y: dy } = onRing(0, 0, 1, a);
  let far = 0;
  edge.forEach((p, i) => {
    const q = edge[(i + 1) % edge.length],
      ex = q.x - p.x,
      ey = q.y - p.y,
      across = dx * ey - dy * ex;
    if (!across) return;
    const along = (p.x * ey - p.y * ex) / across,
      share = (p.x * dy - p.y * dx) / across;
    // A way through a corner lies on both its sides: rounding mustn't take it
    // off both.
    if (share >= -HAIR && share <= 1 + HAIR) far = Math.max(far, along);
  });
  return far;
}

/**
 * The soot of `layers` torn edges lying on each other, `alphas` each: as dark
 * as all of them in its middle, as one at its edge, and between the two as
 * dark as where half of them lie.
 */
export function sootOf(layers: Pt[][], alphas: number[]): Soot {
  const ways = Array.from({ length: WAYS }, (_, i) => (i / WAYS) * TAU),
    // Out along each way, where each layer ends: the furthest first.
    ends = ways.map((a) =>
      layers.map((edge) => reach(edge, a)).sort((m, n) => n - m),
    ),
    dark = (count: number) =>
      1 - alphas.slice(0, count).reduce((clear, a) => clear * (1 - a), 1),
    half = (layers.length - 1) >> 1,
    ring = (n: number, alpha: number): Ring => ({
      points: ways.map((a, i) => onRing(0, 0, ends[i][n], a)),
      alpha,
    });
  return [
    ring(0, dark(1)),
    ring(half, (dark(half) + dark(half + 1)) / 2),
    ring(layers.length - 1, dark(layers.length)),
  ];
}

const band = new BandShape();
/** Draws it round (0, 0) in `color`. It leaves its fill style behind it. */
export function drawSoot(g: G, soot: Soot, color: number, alpha: number) {
  soot.slice(1).forEach((inner, n) => {
    const outer = soot[n],
      from = outer.alpha * alpha,
      to = inner.alpha * alpha;
    band.begin();
    for (let i = 0; i <= WAYS; i++) {
      const out = outer.points[i % WAYS],
        into = inner.points[i % WAYS];
      band.add(out.x, out.y, into.x, into.y);
    }
    // The plain style first: Phaser's Canvas renderer knows no other.
    g.fillStyle(color, (from + to) / 2);
    g.fillGradientStyle(color, color, color, color, from, from, to, to);
    band.fill(g);
  });
  const middle = soot[soot.length - 1];
  g.fillStyle(color, middle.alpha * alpha).fillPoints(middle.points, true);
}
