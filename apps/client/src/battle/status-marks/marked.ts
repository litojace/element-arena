import type { Pt } from "../../ultimate-fx/solids";

/** A fighter with a status on, as its mark needs to know it this frame. */
export interface Marked {
  x: number;
  /** Its middle, up in the air with it when it jumps. */
  y: number;
  /** Its own ground, where its shadow lies. */
  feetY: number;
  /** Its footprint against the standard champion's, a giant's size included. */
  wide: number;
  /** How much of the mark is there, 0 to 1: it eases in and out. */
  lit: number;
  now: number;
  still: boolean;
}
/** The line from `a` to `c` bent toward `b`, as `n` + 1 points. */
export const bend = (a: Pt, b: Pt, c: Pt, n: number): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      s = 1 - t;
    return {
      x: s * s * a.x + 2 * s * t * b.x + t * t * c.x,
      y: s * s * a.y + 2 * s * t * b.y + t * t * c.y,
    };
  });
