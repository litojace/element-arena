// A placed piece's turn, stretch and place as one matrix: [a, b, c, d, e, f],
// as a canvas takes it. Read right to left: the last is done first.
export type Affine = [number, number, number, number, number, number];

export const mul = (A: Affine, B: Affine): Affine => [
  A[0] * B[0] + A[2] * B[1],
  A[1] * B[0] + A[3] * B[1],
  A[0] * B[2] + A[2] * B[3],
  A[1] * B[2] + A[3] * B[3],
  A[0] * B[4] + A[2] * B[5] + A[4],
  A[1] * B[4] + A[3] * B[5] + A[5],
];
export const moved = (x: number, y: number): Affine => [1, 0, 0, 1, x, y];
export const turned = (a: number): Affine => [
  Math.cos(a),
  Math.sin(a),
  -Math.sin(a),
  Math.cos(a),
  0,
  0,
];
export const scaled = (x: number, y = x): Affine => [x, 0, 0, y, 0, 0];
