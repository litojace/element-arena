import type { G } from "../fx-kits";

/**
 * What a hit leaves in the floor: a crack, a burn, a wet patch. It is over and
 * done with, and must look it: matt, quiet, no glow and no edge line, under
 * everyone and under every warning. docs/floor-marks.md.
 */
export interface Mark {
  look: MarkLook;
  /** Where it struck, on the floor (the court's px). */
  x: number;
  y: number;
  /** How far out it may reach: never further than the hit did. */
  r: number;
  /** The move's own color, for a look that takes one. */
  color?: number;
  /** The dark in the floor's own tint, for a look that breaks it open. */
  dark?: number;
  /** How long it is there, coming and going too (s), if not as its look says. */
  life?: number;
  /** A strip instead of a round: which way it runs from (x, y), and how far. */
  angle?: number;
  long?: number;
  /** A cone instead: from (x, y) along `angle`, this far to either side
   * (radians), `r` out. */
  spread?: number;
}

/** A mark as its look paints it, this frame. */
export interface MarkView {
  x: number;
  y: number;
  r: number;
  color: number;
  dark?: number;
  angle: number;
  long: number;
  spread: number;
  /** Tells it from its neighbours: 0, 1, 2 … in the order they came. */
  seed: number;
  /** Seconds since it struck. */
  age: number;
  /** How far through its life it is (0 to 1): what dries or melts goes by it. */
  k: number;
  /** How much of it shows, its coming and going worked out already. */
  alpha: number;
  /** Low graphics or Reduce motion: one simple shape, and it stands still. */
  plain: boolean;
}

/** One kind of mark: how long it stays, and how it is painted. */
export interface MarkLook {
  /** Seconds, coming and going too. */
  life: number;
  /** Paints it into the floor's layer. It leaves no fill or line style behind. */
  paint(g: G, m: MarkView): void;
}

/** How a mark stands this moment, by whoever keeps its clock. */
export interface Standing {
  seed: number;
  age: number;
  /** All of its life (s). */
  life: number;
  alpha: number;
  plain: boolean;
}
/** `mark` as its look is to paint it. */
export const viewOf = (
  { x, y, r, color = 0xffffff, dark, angle = 0, long = 0, spread = 0 }: Mark,
  { life, ...now }: Standing,
): MarkView => ({
  x,
  y,
  r,
  color,
  dark,
  angle,
  long,
  spread,
  ...now,
  k: Math.min(1, now.age / life),
});
