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
  constructor(most: number) {
    const size = (most + 1) * POINTS;
    this.x = new Float64Array(size);
    this.y = new Float64Array(size);
    this.ground = new Float64Array(size);
  }

  /** Cut the wave in `n`: slices 0 to `n`, from one side of the lane to the other. */
  cut(lane: Lane, pose: WavePose, n: number) {
    const { x, y, ground } = this,
      { front, high, curl, time, seed } = pose,
      // A low swell is no deeper than it is high.
      deep = Math.min(1, 0.3 + high / 90);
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
}
