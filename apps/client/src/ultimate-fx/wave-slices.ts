import type { Lane } from "./lane";

/** How a wall of water stands at one moment. */
export interface WavePose {
  /** Where its foot is along the lane. */
  front: number;
  /** Height of its crest. */
  high: number;
  /** 0 stands up straight, 1 has thrown its lip over. */
  curl: number;
  /** Seconds, for the chop and the laces. */
  time: number;
  seed: number;
}

/** Its outline from behind, over the crest, to the lip and down the face. */
const STANDING: [number, number][] = [
  [-78, 0],
  [-64, 0.2],
  [-50, 0.48],
  [-36, 0.78],
  [-24, 0.96],
  [-15, 1.02],
  [-12, 1],
  [-13, 0.93],
  [-18, 0.8],
  [-22, 0.6],
  [-20, 0.34],
  [-8, 0],
];
const CURLED: [number, number][] = [
  [-78, 0],
  [-64, 0.24],
  [-50, 0.56],
  [-35, 0.86],
  [-18, 1],
  [-2, 0.95],
  [9, 0.76],
  [10, 0.52],
  [0, 0.66],
  [-15, 0.62],
  [-19, 0.32],
  [-6, 0],
];
/** Points in the outline, and its last: the foot of the face. */
export const POINTS = STANDING.length;
export const LAST = POINTS - 1;
/** Its highest point, as it curls over: up to here is its back. */
export const CREST = 4;
/** The points of the outline that are the lip's own edge: this and the one before. */
export const TIP = 7;

/**
 * A wall of water cut in slices along it: the outline at each, on the screen.
 * Keep one and cut the next wave into it.
 */
export class WaveSlices {
  /** Of point `p` of slice `i`, at `i * POINTS + p`. */
  readonly x: Float64Array;
  readonly y: Float64Array;
  /** The y of the floor under it. */
  readonly ground: Float64Array;
  /** How many slices the last wave was cut in. */
  private count = 0;
  constructor(most: number) {
    const size = (most + 1) * POINTS;
    this.x = new Float64Array(size);
    this.y = new Float64Array(size);
    this.ground = new Float64Array(size);
  }

  /** Cut the wave in `n`: slices 0 to `n`, from one side of the lane to the other. */
  cut(lane: Lane, pose: WavePose, n: number) {
    this.count = n;
    const { x, y, ground } = this,
      { front, high, curl, time, seed } = pose,
      // A low swell is no deeper than it is high, and rises from nothing.
      deep = Math.min(1, high / 33, 0.3 + high / 90);
    for (let i = 0, at = 0; i <= n; i++) {
      const share = i / n,
        across = (share * 2 - 1) * lane.half,
        // It bows forward in the middle and thins toward its two ends.
        along = front + 10 * Math.cos((share - 0.5) * Math.PI) - 10,
        thin = 0.62 + 0.38 * Math.sin(Math.PI * (0.12 + 0.76 * share)),
        chop =
          1 +
          0.07 * Math.sin(share * 15 + time * 7 + seed) +
          0.05 * Math.sin(share * 31 - time * 11),
        tall = high * thin * chop,
        // The lip hangs in fingers of its own length.
        drip = 0.13 * Math.sin(i * 2.4 + seed + time * 5) * curl,
        footX = lane.x + lane.dx * along - lane.dy * across,
        footY = lane.y + lane.dy * along + lane.dx * across;
      for (let p = 0; p < POINTS; p++, at++) {
        const [u0, v0] = STANDING[p],
          [u1, v1] = CURLED[p],
          u = (u0 + (u1 - u0) * curl) * deep,
          v = v0 + (v1 - v0) * curl - (p === TIP || p === TIP - 1 ? drip : 0);
        x[at] = footX + lane.dx * u;
        ground[at] = footY + lane.dy * u;
        y[at] = ground[at] - v * tall;
      }
    }
  }

  /**
   * Whether the strip from slice `i` to the next, at point `p` of the outline,
   * turns away from the camera with both its halves (it can be bent): the
   * rest of the wave stands before it.
   */
  turnedAway(i: number, p: number) {
    const a = i * POINTS + p,
      b = a + POINTS;
    return this.clockwise(a, b, b + 1) && this.clockwise(a, b + 1, a + 1);
  }

  /** Whether these three points turn as a strip's back does. */
  private clockwise(a: number, b: number, c: number) {
    const { x, y } = this;
    return (x[b] - x[a]) * (y[c] - y[a]) > (y[b] - y[a]) * (x[c] - x[a]);
  }

  /** Whether (`px`, `py`) on the screen is inside the wave, seen from its end. */
  covers(px: number, py: number) {
    for (let i = 0; i <= this.count; i++)
      if (this.within(i, px, py)) return true;
    return false;
  }

  /** Whether the outline of cut `i` goes round (`px`, `py`). */
  private within(i: number, px: number, py: number) {
    const { x, y } = this,
      at = i * POINTS;
    // Below both its feet there is nothing of it.
    if (this.ground[at + LAST] < py && this.ground[at] < py) return false;
    let inside = false;
    for (let p = at, q = at + LAST; p < at + POINTS; q = p++)
      if (
        y[p] > py !== y[q] > py &&
        px < x[p] + ((x[q] - x[p]) * (py - y[p])) / (y[q] - y[p])
      )
        inside = !inside;
    return inside;
  }
}
