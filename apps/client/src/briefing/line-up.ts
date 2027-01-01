/**
 * How a side stands in a briefing's picture: row after row along the floor,
 * each row on one line. A later row stands a little further back: higher up
 * the floor, and smaller by as much as the floor's own lines say. Measured
 * in champions' heights, so that both sides can be drawn at one size
 * (panels.ts).
 */

/** A figure, beside a champion. */
export interface Build {
  /** Its height, in a champion's. */
  tall: number;
  /** Its width over its own height, ears and gear counted in. */
  wide: number;
}
export const CHAMPION: Build = { tall: 1, wide: 0.86 };

/** The floor both sides stand on, percent of the picture's height. */
export interface Floor {
  /** Its eye line. */
  eye: number;
  /** Where the front rows' feet are. */
  front: number;
  /** The furthest any feet may stand. */
  back: number;
}
/** Where a figure stands in its side's line. */
export interface Standing {
  /** Its middle, from where its line begins: the end nearest the other side. */
  along: number;
  /** Its feet, percent of the picture's height. */
  bottom: number;
  /** As it looks from here, in the front row's champions' heights. */
  tall: number;
  wide: number;
}
export interface Line {
  /** From the nearest figure's edge to the last one's. */
  long: number;
  /** The rows as they came, nearest first. */
  rows: Standing[][];
}

/** The last row is no smaller than this beside the first. */
export const LEAST_BEHIND = 0.88;
/** Champions stand into each other by this share of their width: beside one
 *  another in a row, and a row behind the one before it. */
const BESIDE = 0.14;
const BEHIND = 0.24;

/** The line `rows` make, the nearest first. */
export function lineUp(
  rows: readonly (readonly Build[])[],
  { eye, front, back }: Floor,
): Line {
  const deep = Math.min(back - front, (1 - LEAST_BEHIND) * (eye - front));
  const step = Math.max(0, deep) / Math.max(1, rows.length - 1);
  let edge = 0;
  let before: Build | undefined;
  const standing = rows.map((row, r) => {
    const bottom = front + r * step;
    const scale = (eye - bottom) / (eye - front);
    return row.map((build, i): Standing => {
      const tall = build.tall * scale;
      const wide = build.wide * tall;
      // (Nobody stands into a big one: its helpers' faces are seen past it.)
      if (before && before.tall === 1 && build.tall === 1)
        edge -= wide * (i ? BESIDE : BEHIND);
      const along = edge + wide / 2;
      edge += wide;
      before = build;
      return { along, bottom, tall, wide };
    });
  });
  return { long: edge, rows: standing };
}
