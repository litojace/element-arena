// Prismell's solid forms (x its left, y up, z forward) and where its
// features lie on them. The body stands on the floor at the origin; the
// head and the shell are about their own middles. They fill today's outlines.
import type { Mass } from "../kit/mass";
import { DEG, viewAt, vec, type View } from "../kit/view";

/** The head turns a little less than the body, so more of the face shows. */
export const HEAD_VIEWS: View[] = [0, 34, 74, 135, 180].map((deg, i) =>
  viewAt(deg * DEG, i),
);
/** The shell's half-width, half-height and half-length. */
export const ROUND = vec(68, 74, 78);
export const SHELL: Mass[] = [{ at: vec(0, 0, 0), size: ROUND }];
export const JOINTS = {
  head: vec(0, 92, 66),
  shell: vec(0, 114, -34),
  /** The heart, about the shell's middle. */
  core: vec(0, 6, -6),
};
/** The head's height on screen: one in every view, so the eyes keep their line. */
export const HEAD_LEVEL = -78;
/** A long foot, a slim neck up to the head. */
export const BODY: Mass[] = [
  { at: vec(0, 12, -86), size: vec(12, 10, 24) },
  { at: vec(0, 17, -58), size: vec(20, 15, 28) },
  { at: vec(0, 20, -22), size: vec(27, 19, 34) },
  { at: vec(0, 23, 16), size: vec(29, 22, 32) },
  { at: vec(0, 34, 42), size: vec(28, 33, 26) },
  { at: vec(0, 58, 56), size: vec(24, 34, 22) },
];
/** The hem of the foot: how far out it lies at z, for its ruffle. */
export const HEM: [z: number, out: number][] = [
  [-112, 0],
  [-98, 11],
  [-78, 19],
  [-50, 26],
  [-10, 31],
  [26, 32],
  [50, 26],
  [64, 14],
  [69, 0],
];
/** Round, fuller at the cheeks, with a soft little muzzle. */
export const HEAD: Mass[] = [
  { at: vec(0, 1, -2), size: vec(38, 36, 37) },
  { at: vec(0, -9, 3), size: vec(37, 25, 33) },
  { at: vec(0, -9, 21), size: vec(19, 13, 18) },
];
export const EYE = { x: 17.5, y: 0 };
export const CHEEKS = [1, -1].map((side) => ({
  at: vec(26 * side, -13, 25),
  r: 11.5,
}));
export const MOUTH = {
  half: 11,
  y: (u: number) => -15.5 + 3.4 * u * u,
};
/** A feeler's root on the head, and the way it stands. */
export const FEELER = {
  root: vec(14, 30, 4),
  way: vec(0.42, 0.88, 0.14),
  long: 37,
};
