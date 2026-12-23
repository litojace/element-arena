import { mix } from "./fx-timing";
import {
  curveAt,
  disc,
  limb,
  solidShape,
  type G,
  type Pt,
} from "./signature/shapes";

/**
 * The eighth note as the story's finale leaves it: a music note whose flag is
 * a new leaf (the Eighth Note aura, eighth-note-aura.ts; the Octave entrance,
 * signature/octave.ts). Lit from the upper left, as every signature piece.
 */
export const LEAF_NOTE = {
  ink: 0x1d3318,
  deep: 0x3f8a3a,
  base: 0x7fcf6a,
  lit: 0xd9f7c4,
} as const;

/** Its lines round the head's middle, `r` (half the head's width) as 1. */
const STEM: Pt[] = [
  { x: 0.78, y: -0.2 },
  { x: 0.84, y: -1.7 },
  { x: 0.8, y: -3.1 },
];
const LEAF: Pt[] = [
  { x: 0.8, y: -3.1 },
  { x: 1.7, y: -2.85 },
  { x: 2.25, y: -2.1 },
  { x: 2.2, y: -1.15 },
];
const leafHalf = (k: number) => 0.52 * Math.sin(Math.PI * k ** 0.8) + 0.02;

/**
 * The note with its head's middle on (x, y). `grown`, 0 to 1: the head first,
 * then the stem, then the leaf opens. `sway` leans all of it, in radians.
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
    line = Math.max(0.7, r * 0.17),
    head = Math.min(1, grown / 0.3),
    stem = Math.min(1, Math.max(0, (grown - 0.2) / 0.4)),
    leaf = Math.min(1, Math.max(0, (grown - 0.5) / 0.5));
  const oval = (k: number, dx = 0, dy = 0) =>
    Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2,
        px = Math.cos(a) * k * head,
        py = Math.sin(a) * 0.72 * k * head;
      // The engraver's lean: the head tips up to the right.
      return at({
        x: px * 0.94 + py * 0.34 + dx,
        y: py * 0.94 - px * 0.34 + dy,
      });
    });
  if (stem > 0.02) {
    const top = curveAt(STEM, stem),
      line2 = [STEM[0], { x: mix(STEM[0].x, top.x, 0.5), y: top.y / 2 }, top];
    solidShape(
      g,
      limb(line2, () => 0.17, 4).map(at),
      LEAF_NOTE.deep,
      LEAF_NOTE.ink,
      line,
      alpha,
    );
  }
  if (leaf > 0.02) {
    const open = LEAF.map((p) => ({
      x: mix(LEAF[0].x, p.x, leaf),
      y: mix(LEAF[0].y, p.y, leaf),
    }));
    solidShape(
      g,
      limb(open, (k) => leafHalf(k) * leaf, 9).map(at),
      LEAF_NOTE.base,
      LEAF_NOTE.ink,
      line,
      alpha,
    );
    // The half away from the light, and the vein between them.
    const under = limb(open, (k) => leafHalf(k) * leaf, 9);
    g.fillStyle(LEAF_NOTE.deep, alpha).fillPoints(
      [...under.slice(10).map(at), ...open.map(at).slice(0, 1)],
      true,
    );
    g.lineStyle(line * 0.7, LEAF_NOTE.lit, alpha).strokePoints(
      Array.from({ length: 7 }, (_, i) => at(curveAt(open, (i / 6) * 0.82))),
    );
  }
  solidShape(g, oval(1), LEAF_NOTE.base, LEAF_NOTE.ink, line, alpha);
  g.fillStyle(LEAF_NOTE.deep, alpha).fillPoints(oval(0.78, 0.12, 0.17), true);
  g.fillStyle(LEAF_NOTE.base, alpha).fillPoints(oval(0.76, -0.05, -0.02), true);
  const shine = at({ x: -0.3, y: -0.22 });
  g.fillStyle(LEAF_NOTE.lit, 0.9 * alpha);
  disc(g, shine.x, shine.y, r * 0.24 * head);
}
