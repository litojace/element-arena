// Tidelotl's solid forms, about each part's middle (x its left, y up,
// z forward), and where its features lie on them. The head and body fill
// today's ellipsoids (boss-tidelotl-paint.ts, HEAD and BODY), which the
// waterline round it is worked out from.
import { smooth } from "../kit/color";
import type { Mass } from "../kit/mass";
import { DEG, vec, viewAt, type Vec, type View } from "../kit/view";

/** The head turns a little less than the body, so more of the face shows. */
export const HEAD_VIEWS: View[] = [0, 38, 84, 136, 180].map((deg, i) =>
  viewAt(deg * DEG, i),
);

/** Where its parts join the body: today's places (boss-tidelotl-paint.ts, ATTACH). */
export const JOINTS = {
  body: vec(0, 0, 0),
  head: vec(0, 42, 48),
  legFL: vec(44, -22, 34),
  legFR: vec(-44, -22, 34),
  legBL: vec(40, -20, -40),
  legBR: vec(-40, -20, -40),
  tail: vec(0, 4, -62),
};

const EYE_AT = vec(46, 17, 43);
const eachSide = (at: Vec, size: Vec): Mass[] =>
  [1, -1].map((side) => ({ at: vec(at.x * side, at.y, at.z), size }));

/** A broad low dome, full cheeks, a wide muzzle, and a mound under each eye. */
export const HEAD: Mass[] = [
  { at: vec(0, 6, -6), size: vec(82, 71, 70) },
  { at: vec(0, -20, 4), size: vec(91, 55, 69) },
  { at: vec(0, -10, 26), size: vec(68, 42, 52) },
  ...eachSide(EYE_AT, vec(33, 27, 24)),
];
export const BODY: Mass[] = [
  { at: vec(0, 0, 6), size: vec(61, 45, 62) },
  { at: vec(0, 1, -34), size: vec(47, 38, 42) },
];

/** Which way each eye looks out from the middle of the head (its left one). */
export const EYE = { x: 47, y: 18 };
/** The mouth's line, −1..1 across: nearly level, turning up at its ends. */
export const MOUTH = {
  half: 62,
  y: (u: number) => -13 + 9.5 * Math.pow(Math.abs(u), 2.6),
};
/** The pearl's place on the brow. */
export const PEARL = { x: 0, y: 48 };

/** The pale part starts at the mouth and runs under the chin. */
export const chin = (p: Vec) => {
  const line = MOUTH.y(p.x / MOUTH.half),
    down = smooth(line + 1.5, line - 3, p.y),
    front = smooth(-16, 26, p.z + Math.max(0, -28 - p.y) * 1.1),
    side = smooth(88, 58, Math.abs(p.x) + Math.max(0, p.y + 26) * 0.5);
  return down * front * side;
};
export const belly = (p: Vec) => smooth(-4, -26, p.y + Math.abs(p.x) * 0.16);

const crown = (p: Vec) =>
  smooth(-34, 20, p.y) * (1 - 0.8 * smooth(26, 56, p.z) * smooth(48, 24, p.y));
export const speckledHead = (p: Vec) => Math.max(0.12, crown(p));
export const speckledBody = (p: Vec) => smooth(-22, 6, p.y);
export const CHEEKS = [1, -1].map((side) => ({
  at: vec(66 * side, -5, 44),
  r: 29,
}));
