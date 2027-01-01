/**
 * What Thunderstorm's cloud is heaped out of: a tall heap of billows over a
 * belly of round hanging pouches. 1 is the cloud's half width; x goes right,
 * y down from the middle of its foot. `thundercloud.ts` draws it.
 */

/** One billow, back to front: where it is and how wide. */
export interface Billow {
  x: number;
  y: number;
  r: number;
  /** 0 in the cloud's deepest shade, 1 in full light. */
  light: number;
  /** Small ones on its rim, and which way they face (radians, -PI/2 up). */
  knobs?: number;
  faces?: number;
}
/** A strand of far rain out of the belly: its root and its length. */
export interface Strand {
  x: number;
  y: number;
  long: number;
}

const UP = -Math.PI * 0.55,
  LEFT = -Math.PI * 0.8,
  RIGHT = -Math.PI * 0.3;

export const BILLOWS: readonly Billow[] = [
  // The crown, furthest back: its tower stands left of the middle.
  { x: 0.2, y: -0.4, r: 0.19, light: 0.7, knobs: 6, faces: UP },
  { x: -0.14, y: -0.45, r: 0.21, light: 0.84, knobs: 7, faces: UP },
  { x: 0.46, y: -0.27, r: 0.17, light: 0.62, knobs: 6, faces: RIGHT },
  { x: -0.44, y: -0.28, r: 0.19, light: 0.8, knobs: 6, faces: LEFT },
  { x: 0.69, y: -0.12, r: 0.15, light: 0.5, knobs: 6, faces: RIGHT },
  { x: -0.7, y: -0.11, r: 0.15, light: 0.68, knobs: 6, faces: LEFT },
  { x: 0.86, y: -0.01, r: 0.08, light: 0.38, knobs: 4, faces: RIGHT },
  { x: -0.86, y: 0.0, r: 0.085, light: 0.5, knobs: 4, faces: LEFT },
  // The belly: pouches of all sizes, none level with the next.
  { x: 0.69, y: 0.02, r: 0.09, light: 0.18 },
  { x: -0.68, y: 0.03, r: 0.1, light: 0.24 },
  { x: 0.2, y: 0.03, r: 0.1, light: 0.17 },
  { x: -0.28, y: 0.04, r: 0.1, light: 0.22 },
  { x: 0.53, y: 0.055, r: 0.115, light: 0.2 },
  { x: -0.48, y: 0.06, r: 0.135, light: 0.26 },
  { x: 0.36, y: 0.07, r: 0.085, light: 0.18 },
  { x: 0.02, y: 0.065, r: 0.15, light: 0.22 },
  // The heap in front, over the pouches' roots.
  { x: 0.12, y: -0.2, r: 0.21, light: 0.6, knobs: 6, faces: UP },
  { x: -0.24, y: -0.2, r: 0.19, light: 0.66, knobs: 6, faces: LEFT },
  { x: 0.46, y: -0.09, r: 0.16, light: 0.42, knobs: 5, faces: UP },
  { x: -0.54, y: -0.06, r: 0.14, light: 0.5, knobs: 5, faces: LEFT },
  { x: 0.21, y: -0.06, r: 0.13, light: 0.38, knobs: 5, faces: UP },
  { x: -0.13, y: -0.07, r: 0.15, light: 0.44, knobs: 5, faces: UP },
  { x: 0.66, y: -0.03, r: 0.09, light: 0.32, knobs: 4, faces: RIGHT },
  { x: -0.36, y: -0.02, r: 0.1, light: 0.36, knobs: 4, faces: UP },
];

export const STRANDS: readonly Strand[] = [
  { x: -0.62, y: 0.1, long: 0.16 },
  { x: -0.5, y: 0.16, long: 0.2 },
  { x: -0.37, y: 0.12, long: 0.17 },
  { x: -0.09, y: 0.18, long: 0.18 },
  { x: 0.05, y: 0.18, long: 0.22 },
  { x: 0.18, y: 0.1, long: 0.16 },
  { x: 0.44, y: 0.13, long: 0.19 },
  { x: 0.57, y: 0.15, long: 0.17 },
];
