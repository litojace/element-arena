import { bead } from "./auras/round";
import { strip, TAU, type G, type Pt } from "./auras/aura-kit";
import { clamp01, mix } from "./fx-timing";

/**
 * The eighth note as the story's finale leaves it: a music note whose flag is
 * a new leaf (the Eighth Note aura, auras/eighth-note.ts; the Octave entrance,
 * signature/octave.ts). Lit from the upper left. Made of bands and convex
 * shapes, as an aura must be (docs/shop-auras.md, "What it costs").
 */
export const LEAF_NOTE = {
  ink: 0x1d3318,
  deep: 0x3f8a3a,
  base: 0x7fcf6a,
  lit: 0xd9f7c4,
} as const;

/** Its lines round the head's middle, half the head's width as 1. */
const STEM = {
  foot: { x: 0.8, y: -0.1 },
  top: { x: 0.82, y: -3.1 },
  half: 0.17,
};
/** The leaf's middle line, from the stem's top, and half its width along it. */
const LEAF: readonly Pt[] = [
  { x: 0.82, y: -3.1 },
  { x: 2.05, y: -3 },
  { x: 2.6, y: -2 },
  { x: 2.3, y: -0.85 },
];
const leafHalf = (k: number) => 0.5 * Math.sin(Math.PI * k ** 0.75);
const LEAF_STEPS = 6;
/** The head tips up to the right, as an engraved one does. */
const TIP = -0.35;

const onLeaf = (k: number): Pt => {
  const m = 1 - k,
    w = [m ** 3, 3 * m * m * k, 3 * m * k * k, k ** 3];
  return {
    x: LEAF.reduce((sum, p, i) => sum + p.x * w[i], 0),
    y: LEAF.reduce((sum, p, i) => sum + p.y * w[i], 0),
  };
};
/** A line along the leaf, `side` of its half width off its middle and `by`
 *  more, to `to` of its length. */
function leafLine(side: number, by = 0, to = 1): Pt[] {
  return Array.from({ length: LEAF_STEPS + 1 }, (_, i) => {
    const k = (i / LEAF_STEPS) * to,
      p = onLeaf(k),
      q = onLeaf(Math.min(1, k + 0.01)),
      o = onLeaf(Math.max(0, k - 0.01)),
      long = Math.hypot(q.x - o.x, q.y - o.y),
      off = side * leafHalf(k) + by;
    return {
      x: p.x + ((q.y - o.y) / long) * off,
      y: p.y - ((q.x - o.x) / long) * off,
    };
  });
}

/**
 * The note with its head's middle on (x, y), its head `r` to each side.
 * `grown`, 0 to 1: the head first, then the stem, then the leaf opens. `sway`
 * leans all of it, in radians.
 */
export function leafNote(
  g: G,
  x: number,
  y: number,
  r: number,
  alpha: number,
  { grown = 1, sway = 0 }: { grown?: number; sway?: number } = {},
) {
  if (alpha <= 0 || r <= 0 || grown <= 0) return;
  const cos = Math.cos(sway),
    sin = Math.sin(sway),
    at = (p: Pt): Pt => ({
      x: x + (p.x * cos - p.y * sin) * r,
      y: y + (p.x * sin + p.y * cos) * r,
    }),
    ink = Math.max(0.9, r * 0.17) / r,
    head = clamp01(grown / 0.3),
    stem = clamp01((grown - 0.2) / 0.4),
    leaf = clamp01((grown - 0.5) / 0.5),
    band = (one: Pt[], other: Pt[], color: number) =>
      strip(g, one.map(at), other.map(at), color, alpha);
  const pole = (by: number, color: number) => {
    const { foot, top, half } = STEM,
      up = mix(foot.y, top.y, stem) - by;
    band(
      [
        { x: foot.x - half - by, y: foot.y },
        { x: top.x - half - by, y: up },
      ],
      [
        { x: foot.x + half + by, y: foot.y },
        { x: top.x + half + by, y: up },
      ],
      color,
    );
  };
  const opened = (line: Pt[]) =>
    line.map((p) => ({
      x: mix(LEAF[0].x, p.x, leaf),
      y: mix(LEAF[0].y, p.y, leaf),
    }));
  // All its ink, then its colors.
  if (stem > 0) pole(ink, LEAF_NOTE.ink);
  if (leaf > 0)
    band(opened(leafLine(1, ink)), opened(leafLine(-1, -ink)), LEAF_NOTE.ink);
  const oval = (
    dx: number,
    dy: number,
    k: number,
    by: number,
    tone: number,
  ) => {
    const n = 10,
      half = (from: number) =>
        Array.from({ length: n / 2 + 1 }, (_, i) => {
          const a = from * (i / n) * TAU,
            px = Math.cos(a) * (k + by) * head,
            py = Math.sin(a) * (0.74 * k + by) * head;
          return {
            x: dx + px * Math.cos(TIP) - py * Math.sin(TIP),
            y: dy + px * Math.sin(TIP) + py * Math.cos(TIP),
          };
        });
    band(half(1), half(-1), tone);
  };
  oval(0, 0, 1, ink, LEAF_NOTE.ink);
  if (stem > 0) pole(0, LEAF_NOTE.deep);
  oval(0, 0, 1, 0, LEAF_NOTE.deep);
  oval(-0.08, -0.08, 0.84, 0, LEAF_NOTE.base);
  if (leaf > 0) {
    band(opened(leafLine(1)), opened(leafLine(0)), LEAF_NOTE.base);
    band(opened(leafLine(0)), opened(leafLine(-1)), LEAF_NOTE.deep);
    band(
      opened(leafLine(0, 0.07, 0.86)),
      opened(leafLine(0, -0.05, 0.86)),
      LEAF_NOTE.lit,
    );
  }
  const shine = at({ x: -0.36, y: -0.2 });
  if (alpha > 0.5)
    bead(g, shine, r * 0.24 * head, LEAF_NOTE.lit, { high: r * 0.17 * head });
}
