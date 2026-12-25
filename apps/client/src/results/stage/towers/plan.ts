/**
 * The far towers behind a climb's end: where each stands and where its
 * windows are, in the court's world units about its middle (x 0) and the
 * platform's far edge (y 0, up is less). The painter (paint.ts, build time)
 * and the light in the windows (far-towers.ts) both read it.
 */
/** The picture's box, in those units. */
export const TOWERS_BOX = { x: -600, y: -306, w: 1200, h: 246 } as const;

export interface Tower {
  x: number;
  /** The platform on its top, and how wide the tower is there and at its foot. */
  top: number;
  topHalf: number;
  footHalf: number;
  /** Times the stair crosses its face. */
  turns: number;
  /** 0 near, 1 lost in the haze. */
  far: number;
}
/** Every foot stands in the clouds. */
export const FOOT = TOWERS_BOX.y + TOWERS_BOX.h;

/**
 * Farthest first: a nearer one is painted over it. The two nearest stand
 * clear of whoever stands alone on the stage, one to each side.
 */
export const TOWERS: readonly Tower[] = [
  { x: -392, top: -158, topHalf: 9, footHalf: 15, turns: 4, far: 0.62 },
  { x: -66, top: -172, topHalf: 9, footHalf: 15, turns: 4, far: 0.6 },
  { x: 236, top: -196, topHalf: 10, footHalf: 17, turns: 4, far: 0.55 },
  { x: -528, top: -212, topHalf: 15, footHalf: 25, turns: 5, far: 0.32 },
  { x: 430, top: -232, topHalf: 17, footHalf: 29, turns: 5, far: 0.28 },
  { x: -172, top: -246, topHalf: 21, footHalf: 36, turns: 5, far: 0.12 },
];

/** Its half width at height `y`. */
export const halfAt = (t: Tower, y: number) =>
  t.topHalf + ((y - t.top) / (FOOT - t.top)) * (t.footHalf - t.topHalf);

/** Where the stair starts each crossing, from the top down; the next goes on from its end. */
export function stairOf(t: Tower) {
  const from = t.top + t.topHalf * 0.9,
    rise = (FOOT - from) / t.turns;
  return Array.from({ length: t.turns }, (_, i) => ({
    y: from + i * rise,
    drop: rise,
    /** 1: it comes down from left to right. */
    way: (i % 2 ? -1 : 1) as 1 | -1,
  }));
}

export interface TowerWindow {
  /** The middle of its sill. */
  x: number;
  y: number;
  w: number;
  h: number;
  far: number;
}
/** One arched window in the open wedge over each crossing, two lower down. */
export const windowsOf = (t: Tower): TowerWindow[] =>
  stairOf(t).flatMap(({ y, drop, way }, i) => {
    const w = t.topHalf * 0.3,
      sill = y + drop * 0.34,
      side = t.x + way * halfAt(t, sill) * 0.42,
      one = { x: side, y: sill, w, h: w * 1.75, far: t.far };
    return i < 2 ? [one] : [one, { ...one, x: side - way * w * 1.7 }];
  });
