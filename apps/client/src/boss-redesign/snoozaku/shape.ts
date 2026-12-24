// Snoozaku's solid forms (x its left, y up, z forward) and where its
// features lie on them. The body stands on the floor at the origin; the head
// and the legs are about their own joints. They fill today's outlines.
import { smooth } from "../kit/color";
import type { Mass } from "../kit/mass";
import { headViews, vec, type Vec } from "../kit/view";

/** The head turns a little less than the body, so more of the face shows. */
export const HEAD_VIEWS = headViews([0, 38, 82, 135, 180], "bowed");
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
/** The shoulders and the haunches: part of the body, down to the elbow. */
const ROOTS: Mass[] = [1, -1].flatMap((side) => [
  { at: vec(35 * side, 52, 38), size: vec(21.5, 32, 25) },
  { at: vec(36 * side, 56, -60), size: vec(22, 29, 25) },
]);
/** The body as it is seen: its barrel, and the roots its legs grow out of. */
export const TORSO: Mass[] = [...BODY, ...ROOTS];
/** How far a point of the body is over a leg's root: 0 beside it, 1 on it. */
export const rooted = (p: Vec) =>
  Math.max(
    ...ROOTS.map(({ at, size }) =>
      smooth(
        1.25,
        0.7,
        Math.hypot((p.x - at.x) / size.x, (p.z - at.z) / size.z),
      ),
    ),
  );
/**
 * A stout leg, one column from inside its root down to a round foot, a little
 * wider there. It is nowhere wider at its top: that would show as a ball.
 */
export const LIMB: Mass[] = [
  { at: vec(0, 20, 0), size: vec(22, 42, 22) },
  { at: vec(0, -10, 0), size: vec(22, 25, 22) },
  { at: vec(0, -23, 0), size: vec(23.5, 20, 23.5) },
  { at: vec(0, -35, 2.5), size: vec(23, 12, 24) },
];
/** A far leg, without the top its body always covers. */
export const FAR_LIMB: Mass[] = LIMB.slice(1);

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
/** Where a hind leg grows from its haunch, seen from its side: round above, straight down below. */
const HAUNCH = { y: JOINTS.BL.y + 16, z: JOINTS.BL.z, r: 28 };
/**
 * The cream saddle round its middle, its edges soft and a little ragged. It
 * keeps clear of the haunches: under a hind leg's hip it showed inside the leg.
 */
export const saddle = (p: Vec) => {
  const lean = p.z + (p.y - 60) * 0.12,
    haunch = Math.hypot(Math.max(0, p.y - HAUNCH.y), p.z - HAUNCH.z);
  return (
    smooth(9, 1, lean) *
    smooth(-58, -50, lean) *
    smooth(HAUNCH.r - 5, HAUNCH.r + 3, haunch)
  );
};
