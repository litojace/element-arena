import type { CloudShape, Strand } from "./storm-cloud";

const UP = -Math.PI * 0.55,
  LEFT = -Math.PI * 0.78,
  RIGHT = -Math.PI * 0.32;
const rain = (...at: [x: number, y: number, long: number][]): Strand[] =>
  at.map(([x, y, long]) => ({ x, y, long }));
/** A storm's violet gray: dark, so its own lightning is what lights it. */
const STORM = [0x1b1930, 0x2a2743, 0x3b3759, 0x524d74, 0x706b93, 0x9793b5];

/** A: a tall heap, two great billows leading, over a heavy sagging belly. */
export const HEAP: CloudShape = {
  tones: STORM,
  line: 2.2,
  billows: [
    { x: 0.52, y: -0.2, r: 0.23, light: 0.6, knobs: 6, faces: RIGHT },
    { x: -0.58, y: -0.15, r: 0.22, light: 0.74, knobs: 6, faces: LEFT },
    { x: 0.8, y: -0.03, r: 0.12, light: 0.42, knobs: 5, faces: RIGHT },
    { x: -0.83, y: -0.02, r: 0.11, light: 0.58, knobs: 4, faces: LEFT },
    // The two that lead: the tower, and its shoulder.
    { x: -0.14, y: -0.31, r: 0.33, light: 1, knobs: 9, faces: UP },
    { x: 0.27, y: -0.18, r: 0.28, light: 0.76, knobs: 7, faces: UP },
    // Low in front, more in shade: one broad, two small.
    {
      x: -0.37,
      y: -0.05,
      r: 0.24,
      flat: 0.75,
      light: 0.58,
      knobs: 7,
      faces: UP,
    },
    { x: 0.62, y: -0.03, r: 0.13, light: 0.34, knobs: 4, faces: UP },
    { x: 0.08, y: -0.01, r: 0.17, flat: 0.75, light: 0.4, knobs: 5, faces: UP },
  ],
  belly: [
    { x: -0.64, y: 0.01, r: 0.19, flat: 0.5 },
    { x: -0.36, y: 0.09, r: 0.2, flat: 0.62 },
    { x: -0.12, y: 0.04, r: 0.2, flat: 0.5 },
    { x: 0.12, y: 0.03, r: 0.16, flat: 0.55 },
    { x: 0.32, y: 0.07, r: 0.15, flat: 0.66 },
    { x: 0.55, y: 0.02, r: 0.2, flat: 0.5 },
    { x: 0.73, y: 0.01, r: 0.13, flat: 0.5 },
  ],
  wisps: [
    { x: -0.52, y: 0.1, across: 0.34, down: 0.15, thick: 0.05 },
    { x: 0.02, y: 0.09, across: 0.26, down: 0.12, thick: 0.035 },
    { x: 0.34, y: 0.1, across: 0.38, down: 0.13, thick: 0.05 },
  ],
  strands: rain(
    [-0.6, 0.1, 0.18],
    [-0.46, 0.16, 0.22],
    [-0.33, 0.17, 0.18],
    [-0.16, 0.14, 0.2],
    [-0.02, 0.13, 0.24],
    [0.14, 0.15, 0.18],
    [0.3, 0.17, 0.22],
    [0.45, 0.13, 0.17],
    [0.6, 0.12, 0.2],
  ),
};

/** B: a low, wide storm front, its belly blown out into long wisps. */
export const FRONT: CloudShape = {
  tones: STORM,
  line: 1.9,
  billows: [
    {
      x: 0.6,
      y: -0.15,
      r: 0.24,
      flat: 0.62,
      light: 0.56,
      knobs: 6,
      faces: RIGHT,
    },
    {
      x: -0.62,
      y: -0.13,
      r: 0.23,
      flat: 0.62,
      light: 0.74,
      knobs: 6,
      faces: LEFT,
    },
    {
      x: 0.83,
      y: -0.04,
      r: 0.13,
      flat: 0.55,
      light: 0.4,
      knobs: 4,
      faces: RIGHT,
    },
    {
      x: -0.84,
      y: -0.04,
      r: 0.12,
      flat: 0.55,
      light: 0.6,
      knobs: 4,
      faces: LEFT,
    },
    { x: 0.24, y: -0.24, r: 0.3, flat: 0.64, light: 0.76, knobs: 8, faces: UP },
    {
      x: -0.24,
      y: -0.24,
      r: 0.35,
      flat: 0.66,
      light: 0.96,
      knobs: 9,
      faces: UP,
    },
    {
      x: 0.46,
      y: -0.06,
      r: 0.24,
      flat: 0.54,
      light: 0.44,
      knobs: 6,
      faces: UP,
    },
    {
      x: -0.46,
      y: -0.05,
      r: 0.23,
      flat: 0.54,
      light: 0.58,
      knobs: 6,
      faces: LEFT,
    },
    { x: 0.04, y: -0.05, r: 0.25, flat: 0.52, light: 0.5, knobs: 7, faces: UP },
  ],
  belly: [
    { x: -0.66, y: 0.01, r: 0.2, flat: 0.38 },
    { x: -0.34, y: 0.05, r: 0.26, flat: 0.36 },
    { x: 0.04, y: 0.03, r: 0.25, flat: 0.38 },
    { x: 0.38, y: 0.055, r: 0.24, flat: 0.36 },
    { x: 0.68, y: 0.01, r: 0.18, flat: 0.4 },
  ],
  wisps: [
    { x: -0.78, y: 0.02, across: 0.5, down: 0.13, thick: 0.035 },
    { x: -0.46, y: 0.06, across: 0.6, down: 0.15, thick: 0.045 },
    { x: -0.02, y: 0.05, across: 0.42, down: 0.11, thick: 0.03 },
    { x: 0.22, y: 0.06, across: 0.62, down: 0.13, thick: 0.045 },
    { x: 0.58, y: 0.0, across: 0.52, down: 0.09, thick: 0.035 },
  ],
  strands: rain(
    [-0.66, 0.05, 0.2],
    [-0.5, 0.09, 0.24],
    [-0.34, 0.11, 0.2],
    [-0.18, 0.1, 0.26],
    [0.0, 0.08, 0.2],
    [0.16, 0.09, 0.26],
    [0.32, 0.11, 0.2],
    [0.48, 0.1, 0.24],
    [0.62, 0.06, 0.2],
  ),
};
