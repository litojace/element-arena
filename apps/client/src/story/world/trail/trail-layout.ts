/**
 * Where a chapter's stops sit on its wide trail, as pure numbers (no DOM;
 * tests/unit/story-trail-layout.test.ts holds them).
 *
 * The trail is a long landscape the player pans across (owner, 21 Dec:
 * "kiểu rộng rộng kéo qua lại được"). Its unit is the trail's own height,
 * so one layout fits every screen: a stop's x is in heights from the left
 * edge, its y a share of the height. The view sets `--trail-h` once it has
 * measured its box (trail-mount.ts) and CSS turns units into pixels.
 */

/** Room before the first stop, in heights. */
export const TRAIL_PAD = 0.55;
/**
 * Room after the last stop, in heights: more, so the painting runs on
 * past the small comics after the Keeper (trail-way.ts) and under the
 * stop's card (0.6 to 0.75 of a phone's height wide, with a camera's
 * inset), and the Keeper's set piece has its room.
 */
export const TRAIL_PAD_END = 1.5;
/** Distance between two stops along x, in heights. */
export const TRAIL_GAP = 0.56;
/**
 * How far down the trail is painted, as a share of its height: the most a
 * view ever shows. The view itself is cut just below the lowest stop's
 * stars (owner, 21 Dec: "bỏ luôn phần đồng cỏ ở phía dưới màn hình"):
 * `fitTrailHeight` scales the trail so they sit TRAIL_FOOT_GAP above the
 * view's foot, at every size.
 */
export const TRAIL_SHOWN = 0.86;
/** Pixels between the lowest stop's stars and the view's foot. */
export const TRAIL_FOOT_GAP = 28;
/**
 * Where the road winds round, as a share of the height: low in the view,
 * the land behind it deep (the scenes stand there), the land in front a
 * strip.
 */
const MIDDLE = 0.66;
/** How far the trail winds up and down round the middle, as a share. */
const WIND = 0.012;
/** One wind every this many stops (a slow meander, not a zigzag). */
const WIND_EVERY = 5.2;

type Point = readonly [x: number, y: number];
/** One stretch of road: a cubic Bézier, in heights. */
export type RoadBend = readonly [Point, Point, Point, Point];

export interface TrailLayout {
  /** The world's width, in heights. */
  width: number;
  /** Each stop's centre: x in heights, y as a share of the height. */
  spots: readonly Point[];
  /** Which stop is the last with a scene of its own, the Keeper: small
   *  comics may come after it (trail-way.ts). -1 with no stop. */
  keeper: number;
  /**
   * The road in stretches: the first from the left edge to stop 0, then
   * one from each stop to the next, the last from the last stop to the
   * right edge. Stop k sits at the end of stretch k.
   */
  bends: readonly RoadBend[];
}

const yAt = (i: number) =>
  MIDDLE + WIND * Math.sin((i / WIND_EVERY) * Math.PI * 2 + 0.5);

/** A smooth road through the points (Catmull–Rom as cubic Béziers). */
function bendsThrough(points: readonly Point[]): RoadBend[] {
  const out: RoadBend[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(0, i - 1)];
    const b = points[i];
    const c = points[i + 1];
    const e = points[Math.min(points.length - 1, i + 2)];
    out.push([
      b,
      [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6],
      [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6],
      c,
    ]);
  }
  return out;
}

/** How long a sloping road stays level by a stop, as a share of the way to
 *  the next: past half, so it falls steepest midway between the two. */
const LEVEL = 0.58;

/** A road through the points, level at each of them. */
const levelAt = (points: readonly Point[]): RoadBend[] =>
  points.slice(1).map((to, i) => {
    const from = points[i];
    const reach = (to[0] - from[0]) * LEVEL;
    return [from, [from[0] + reach, from[1]], [to[0] - reach, to[1]], to];
  });

/**
 * The layout of a trail of `n` stops: winding along the plain, or, with
 * `heights` (trail-slopes.ts), level at each stop's own height and falling
 * between them.
 */
export function trailLayout(
  n: number,
  heights?: readonly number[],
): TrailLayout {
  const count = Math.max(0, Math.floor(n));
  const at = (i: number) =>
    heights?.[Math.max(0, Math.min(heights.length - 1, i))] ?? yAt(i);
  const spots: Point[] = Array.from(
    { length: count },
    (_, i) => [TRAIL_PAD + i * TRAIL_GAP, at(i)] as const,
  );
  const width = TRAIL_PAD + TRAIL_PAD_END + Math.max(0, count - 1) * TRAIL_GAP;
  const points: Point[] = [[0, at(-1)], ...spots, [width, at(count)]];
  const bends = heights ? levelAt(points) : bendsThrough(points);
  return { width, spots, keeper: count - 1, bends };
}

const r1 = (n: number) => Math.round(n * 1000) / 10;

/** A stretch as SVG path data, 100 units to a height. */
export function bendPath([a, b, c, d]: RoadBend, move = true) {
  return `${move ? `M${r1(a[0])} ${r1(a[1])} ` : ""}C${r1(b[0])} ${r1(b[1])} ${r1(c[0])} ${r1(c[1])} ${r1(d[0])} ${r1(d[1])}`;
}

/** The whole road as one SVG path. */
export const roadPath = (bends: readonly RoadBend[]) =>
  bends.map((b, i) => bendPath(b, i === 0)).join(" ");

/** A point on a stretch at t in [0, 1]. */
export function pointOn([a, b, c, d]: RoadBend, t: number): Point {
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [
    w[0] * a[0] + w[1] * b[0] + w[2] * c[0] + w[3] * d[0],
    w[0] * a[1] + w[1] * b[1] + w[2] * c[1] + w[3] * d[1],
  ];
}

/**
 * The view's x offset (pixels, ≤ 0) that puts world x `at` (heights) in
 * the middle of the part of the view the player sees (`viewW` pixels from
 * its left), kept inside the world, whose end may pass under a card over
 * the view's right side (`fullW`, the whole view).
 */
export function centredOffset(
  at: number,
  height: number,
  viewW: number,
  width: number,
  fullW = viewW,
) {
  const worldW = width * height;
  const least = Math.min(0, fullW - worldW);
  return Math.max(least, Math.min(0, viewW / 2 - at * height));
}

/**
 * The trail's height in pixels for a view `viewH` tall: as big as puts the
 * lowest stop's stars TRAIL_FOOT_GAP above the view's foot. `below[i]` is
 * how far stop i's box (disc and stars) reaches below its spot, measured
 * at the size before. Never smaller than the painted share covers.
 */
export function fitTrailHeight(
  layout: TrailLayout,
  viewH: number,
  below: readonly number[],
) {
  let h = Infinity;
  layout.spots.forEach(([, y], i) => {
    if (y > 0) h = Math.min(h, (viewH - TRAIL_FOOT_GAP - (below[i] ?? 0)) / y);
  });
  return Math.max(viewH / TRAIL_SHOWN, Number.isFinite(h) ? h : 0);
}

/** The room a small stop at the end keeps to the seen part's right edge,
 *  from its centre, in heights: its book whole, and some land. */
export const END_ROOM = 0.14;

/**
 * How far the trail pans, in pixels: to where the Keeper sits in the
 * middle of the part of the view the player sees, or on until the last
 * small comic after it shows whole, never past the world's end. The
 * painting runs on beyond it, under the card.
 */
export function panReach(
  layout: TrailLayout,
  height: number,
  viewW: number,
  fullW = viewW,
) {
  const at = (i: number) => (layout.spots[i]?.[0] ?? layout.width) * height;
  const lastWhole = at(layout.spots.length - 1) + END_ROOM * height;
  const seen = Math.max(at(layout.keeper) + viewW / 2, lastWhole);
  return Math.min(layout.width * height, seen + fullW - viewW);
}

/**
 * The road's height at world x (heights), sampled from its stretches, so
 * scenery keeps clear of it.
 */
export function roadYAt(bends: readonly RoadBend[], x: number) {
  for (const bend of bends) {
    if (x < bend[0][0] || x > bend[3][0]) continue;
    let prev = pointOn(bend, 0);
    for (let i = 1; i <= 16; i++) {
      const next = pointOn(bend, i / 16);
      if (x <= next[0]) {
        const span = next[0] - prev[0] || 1;
        return prev[1] + ((x - prev[0]) / span) * (next[1] - prev[1]);
      }
      prev = next;
    }
    return prev[1];
  }
  return 0.5;
}
