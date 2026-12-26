import { TAU, hash, type G } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import { StillDrawings } from "../graphics-list/still-drawings";
import { thinned } from "../ultimate-fx/rounded";
import type { Pt } from "../ultimate-fx/solids";

/**
 * The shapes marks are made of, each round (0, 0) on the floor. None is an
 * ellipse: a real mark is torn, and no two in a row are torn the same way.
 * They reach as far up and down as to the sides, as the hits themselves do.
 */

/** The point `r` out from (x, y) at angle `a`, by the court's own measure. */
export const outTo = (x: number, y: number, r: number, a: number): Pt => ({
  x: x + Math.cos(a) * r,
  y: y + Math.sin(a) * r,
});

/** Each shape is cut this many ways; the marks take them in turn. */
export const WAYS = 4;
/** What nobody misses of an outline (px). */
const UNSEEN = 0.25;

const drawn = new StillDrawings<string>(96);
/**
 * Paints a shape that is the same from frame to frame: worked out the first
 * time `name` is put, and from then on only laid in its place. The name says
 * what it is, which way it is cut and how large.
 */
export function lay(
  g: G,
  name: string,
  at: Pt,
  alpha: number,
  draw: (g: G, alpha: number) => void,
  grown = 1,
  /** All of it in this one, which its name need not say. */
  color?: number,
) {
  drawn.put(g, name, at.x, at.y, alpha, draw, {
    wider: grown,
    higher: grown,
    color,
  });
}

/** The waves an outline is made of: how many times round, and how deep. */
const WAVES = [
  [2, 0.3],
  [3, 0.27],
  [5, 0.2],
  [7, 0.13],
  [11, 0.1],
] as const;
/**
 * How far out a torn outline lies at angle `a`, as a share of its furthest:
 * waves over one another, so it has bays and tongues and never a rhythm.
 */
function reachAt(a: number, seed: number, rough: number) {
  const wave = WAVES.reduce(
    (sum, [times, deep], n) =>
      sum + deep * Math.sin(a * times + TAU * hash(seed + n * 7.3)),
    0,
  );
  return 1 - rough * (0.5 + wave / 2);
}

/** A torn outline that reaches `r` at its furthest. */
export function torn(r: number, seed: number, rough = 0.45, points = 40): Pt[] {
  return thinned(
    Array.from({ length: points }, (_, i) => {
      const a = (i / points) * TAU;
      return outTo(0, 0, r * reachAt(a, seed, rough), a);
    }),
    UNSEEN,
  );
}

/** A soft patch's rings from its edge in: how far out, and how dark there. */
const RINGS = [
  [1, 0],
  [0.8, 0.34],
  [0.55, 0.8],
  [0.3, 1],
] as const;
const AROUND = 28;
const band = new BandShape();
/** A patch with no edge to it: nothing where it ends, `dark` in its middle. */
export function softPatch(
  g: G,
  r: number,
  seed: number,
  color: number,
  dark: number,
  alpha: number,
  /** Its middle. */
  { x, y }: Pt = { x: 0, y: 0 },
) {
  const out = Array.from({ length: AROUND + 1 }, (_, i) => {
      const a = ((i % AROUND) / AROUND) * TAU;
      return outTo(0, 0, r * reachAt(a, seed, 0.42), a);
    }),
    at = (share: number) => share * dark * alpha;
  RINGS.slice(1).forEach(([inner, share], n) => {
    const [outer, outerShare] = RINGS[n];
    band.begin();
    for (const p of out)
      band.add(
        x + p.x * outer,
        y + p.y * outer,
        x + p.x * inner,
        y + p.y * inner,
      );
    // The plain style first: Phaser's Canvas renderer knows no other.
    g.fillStyle(color, (at(outerShare) + at(share)) / 2);
    g.fillGradientStyle(
      color,
      color,
      color,
      color,
      at(outerShare),
      at(outerShare),
      at(share),
      at(share),
    );
    band.fill(g);
  });
  const [middle] = RINGS[RINGS.length - 1];
  g.fillStyle(color, dark * alpha).fillPoints(
    out
      .slice(0, AROUND)
      .map((p) => ({ x: x + p.x * middle, y: y + p.y * middle })),
    true,
  );
}

/** Spilt matter: a body with bays and tongues, and a few drops beside it. */
export function splash(
  g: G,
  r: number,
  seed: number,
  color: number,
  alpha: number,
) {
  g.fillStyle(color, alpha).fillPoints(torn(r * 0.9, seed, 0.62), true);
  for (let i = 0; i < 4; i++) {
    const size = r * (0.03 + 0.05 * hash(seed + i * 7)),
      a = TAU * hash(seed + i * 13),
      from = 0.9 * reachAt(a, seed, 0.62) + 0.06,
      at = outTo(0, 0, Math.min(r * from + size, r - size), a);
    g.fillEllipse(at.x, at.y, size * 2.2, size * 1.7, 10);
  }
}
