import { STAND_STEP } from "../../fx-engine";
import type { Pt } from "../../ultimate-fx/solids";

/** A fighter with a mark on, as the marks need to know it this frame. */
export interface Marked {
  x: number;
  /** Its middle, up in the air with it when it jumps. */
  y: number;
  /** Its own ground, where its shadow lies. */
  feetY: number;
  /** The ground it is sorted by (Fx.stand), whatever its size. */
  standsAt: number;
  /** Its footprint against the standard champion's, a giant's size included. */
  wide: number;
  now: number;
  /** Reduce motion: the marks hold still. */
  still: boolean;
}

/**
 * How far before and behind that ground a mark stands: over its feet, behind
 * its body. More than half a row (STAND_STEP), or where the fighter happens
 * to stand would decide which side of it the mark is drawn on.
 */
export const BEFORE = STAND_STEP / 2 + 1;
export const BEHIND = -BEFORE;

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
