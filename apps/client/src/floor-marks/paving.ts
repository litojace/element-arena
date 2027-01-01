import { TAU, hash } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";
import { outTo } from "./shapes";

/**
 * The floor cut into broken slabs, the same ones wherever and whenever one
 * looks: neighbours share their corners, so together they leave no gap and
 * never lie on each other.
 */
export interface Slab {
  key: number;
  /** Tells it from its neighbours. */
  seed: number;
  /** Its corners in turn, on the court. */
  corners: Pt[];
  middle: Pt;
  /** How far its furthest corner is from its middle. */
  reach: number;
}

/** From the middle of one block of the floor to the next (px). */
export const BLOCK = 47;
const ROW = BLOCK * Math.sqrt(0.75),
  REACH = BLOCK / Math.sqrt(3);
/** How far a corner is out of its place, and how many blocks broke in two. */
const ASTRAY = 0.42,
  IN_TWO = 0.15;

/** A corner that three blocks share, out of its place the same way for each. */
function corner(col: number, row: number, nth: number): Pt {
  const mid = blockAt(col, row),
    at = outTo(mid.x, mid.y, REACH, ((nth + 0.5) * TAU) / 6),
    seed = Math.round(at.x) * 1.37 + Math.round(at.y) * 7.91;
  return outTo(at.x, at.y, REACH * ASTRAY * hash(seed), TAU * hash(seed + 3.3));
}
const blockAt = (col: number, row: number): Pt => ({
  x: (col + (row % 2 ? 0.5 : 0)) * BLOCK,
  y: row * ROW,
});
const middleOf = (points: readonly Pt[]): Pt => ({
  x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
  y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
});

/** Blocks cut so far. They are cut the same way again, so they can all go. */
const cut = new Map<number, Slab[]>();
const MOST_KEPT = 1500;
/** More rows than any court has. */
const ROWS = 1 << 12;
/** The slabs of one block: itself, or the two it broke into. */
function slabsOf(col: number, row: number): Slab[] {
  const block = col * ROWS + row,
    known = cut.get(block);
  if (known) return known;
  const seed = Math.abs(col * 31.7 + row * 83.3),
    all = Array.from({ length: 6 }, (_, nth) => corner(col, row, nth)),
    from = Math.floor(3 * hash(seed + 1)),
    parts =
      hash(seed) < IN_TWO
        ? [
            all.slice(from, from + 4),
            [...all.slice(from + 3), ...all.slice(0, from + 1)],
          ]
        : [all],
    slabs = parts.map((corners, i) => {
      const middle = middleOf(corners);
      return {
        key: block * 2 + i,
        seed: seed + i * 5.3,
        corners,
        middle,
        reach: furthest(corners, middle),
      };
    });
  if (cut.size >= MOST_KEPT) cut.clear();
  cut.set(block, slabs);
  return slabs;
}

/** Visits every slab whose block may reach within `r` of (x, y). */
export function eachSlabNear(
  { x, y }: Pt,
  r: number,
  visit: (slab: Slab) => void,
) {
  const far = r + REACH * (1 + ASTRAY);
  for (let row = Math.ceil((y - far) / ROW); row * ROW <= y + far; row++)
    for (let col = Math.floor((x - far) / BLOCK); col * BLOCK <= x + far; col++)
      for (const slab of slabsOf(col, row)) visit(slab);
}

/** How far the furthest corner of `points` is from (x, y). */
export function furthest(points: readonly Pt[], { x, y }: Pt) {
  let far = 0;
  for (const p of points) far = Math.max(far, Math.hypot(p.x - x, p.y - y));
  return far;
}

/** `points` drawn in toward their middle, to `share` of their size. */
export function drawnIn(points: readonly Pt[], share: number, down = 0): Pt[] {
  const mid = middleOf(points);
  return points.map((p) => ({
    x: mid.x + (p.x - mid.x) * share,
    y: mid.y + (p.y - mid.y) * share + down,
  }));
}
