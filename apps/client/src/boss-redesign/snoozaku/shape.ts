// Snoozaku's solid forms (x its left, y up, z forward) and where its
// features lie on them. The body stands on the floor at the origin; the head
// and the legs are about their own joints. They fill today's outlines.
import { smooth } from "../kit/color";
import type { Mass } from "../kit/mass";
import { DEG, viewAt, vec, type Vec, type View } from "../kit/view";

/** The head turns a little less than the body, so more of the face shows. */
export const HEAD_VIEWS: View[] = [0, 38, 82, 135, 180].map((deg, i) =>
  viewAt(deg * DEG, i),
);
/** From a hip to the floor. */
export const LEG = 46;
export const JOINTS = {
  body: vec(0, 58, -12),
  head: vec(0, 126, 58),
  FL: vec(37, LEG, 40),
  FR: vec(-37, LEG, 40),
  BL: vec(39, LEG, -62),
  BR: vec(-39, LEG, -62),
  tail: vec(0, 82, -104),
  heart: vec(0, 40, 76),
};

export const BODY: Mass[] = [
  { at: vec(0, 66, 28), size: vec(59, 47, 47) },
  { at: vec(0, 60, -14), size: vec(65, 47, 64) },
  { at: vec(0, 66, -52), size: vec(62, 48, 50) },
];
/** A broad soft egg, fuller at the cheeks, with a swell where the trunk grows. */
export const HEAD: Mass[] = [
  { at: vec(0, 6, -2), size: vec(57, 54, 53) },
  { at: vec(0, -13, 4), size: vec(62, 44, 52) },
  { at: vec(0, 0, 34), size: vec(24, 23, 27) },
];
/** A stout leg on a round foot. */
export const LIMB: Mass[] = [
  { at: vec(0, 0, 0), size: vec(24, 22, 24) },
  { at: vec(0, -22, 0), size: vec(20, 25, 20) },
  { at: vec(0, -36, 3), size: vec(22, 11, 24) },
];

export const EYE = { x: 29, y: 10 };
export const BROW = { x: 29, y: 31 };
/** How far the near eye sits back in each view, clear of the trunk. */
export const EYE_BACK = [0, 5, 20];
export const CHEEKS = [1, -1].map((side) => ({
  at: vec(42 * side, -12, 38),
  r: 17,
}));
/** The mouth's line, −1..1 across, turning up at its ends. */
export const MOUTH = {
  half: 25,
  y: (u: number) => -28 + 8 * u * u,
};
/** The cream saddle round its middle, its edges soft and a little ragged. */
export const saddle = (p: Vec) => {
  const lean = p.z + (p.y - 60) * 0.12;
  return smooth(9, 1, lean) * smooth(-58, -50, lean);
};
