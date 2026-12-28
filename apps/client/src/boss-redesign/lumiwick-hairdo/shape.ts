// Its form, in the units it was designed in: x its left, y up from the floor
// under it, z the way it faces. A round paper lantern on level ribs, narrow at
// the brass hoop below and open above, where it burned through its own roof.
import { clamp } from "../kit/color";
import { rough } from "../kit/noise";
import { DEG, vec, viewAt, type Pt, type Vec, type View } from "../kit/view";
import type { Field } from "../own-kit/field";

/** The battle's units to one of these, and the floor's height in them on screen. */
export const SIZE = 0.837;
const FLOOR = 90;
/** It is seen level, as its eyes are, so its hair stands clear of its face. */
export const VIEWS: View[] = [0, 45, 90, 135, 180].map((deg, i) =>
  viewAt(deg * DEG, i, 0),
);
/** The face turns less than the lantern, so more of it shows. */
const FACE_YAWS = [0, 33 * DEG, 57 * DEG];
export const fromBehind = (view: number) => view > 2;

/** A place of these units on the battle's page. */
export const seated = ({ x, y }: Pt): Pt => ({
  x: x * SIZE,
  y: y * SIZE + FLOOR,
});
export const placeIn = (view: number, p: Vec): Pt => seated(VIEWS[view].at(p));

const FOOT = 30,
  TOP = 186,
  RIBS = 7;
/** Its paper between the ribs, before it puffs out. */
export const radiusAt = (y: number) =>
  54 + 35 * Math.sin(clamp((y - FOOT) / 142) * Math.PI) ** 0.62;
/** How far from the nearest rib a height is: 0 on it, 1 between two. */
export const betweenRibs = (y: number) =>
  Math.abs(Math.sin(((y - FOOT) / (TOP - FOOT)) * RIBS * Math.PI));
/** Which fold of its paper a height is on, from its foot up. */
export const foldAt = (y: number) =>
  Math.floor(((y - FOOT) / (TOP - FOOT)) * RIBS);
/** How far out its paper is at a height, puff and all. */
export const skinAt = (y: number) =>
  radiusAt(y) * (0.97 + 0.075 * betweenRibs(y) ** 0.6);
export const LANTERN: Field = (x, y, z) =>
  Math.max(
    (Math.hypot(x, z) - skinAt(clamp(y, FOOT, TOP))) * 0.62,
    FOOT - y,
    y - TOP,
  );
/** The hoop at its foot. */
export const HOOP = { y: 35, r: 58, thick: 6.4, tall: 7.4, dips: 8 };

/** The height it burned down to, and how high the paper still stands round the hole. */
export const RIM = 162;
export const burntTo = (view: number, p: Vec) =>
  raggedAt(p) - NEAR_LOWER * (VIEWS[view].turn(p).z / skinAt(RIM));
/** How much lower the hole's near edge shows than its middle: we see into it. */
const NEAR_LOWER = 9;
const raggedAt = ({ x, z }: Vec) => {
  const a = Math.atan2(x, z);
  return (
    RIM +
    5 * Math.sin(a * 5 + 0.7) +
    3.4 * Math.sin(a * 11 + 2) +
    7 * (rough({ x: Math.sin(a) * 7, y: 0, z: Math.cos(a) * 7 }, 5) - 0.5)
  );
};

/** Where a feature of the face shows, how squarely, and how wide it looks. */
export interface OnFace extends Pt {
  facing: number;
  wide: number;
}
/** `x`: along the paper from the middle of its face, `y`: its height. */
export function onFace(view: number, x: number, y: number): OnFace {
  const r = skinAt(y),
    turn = Math.asin(clamp(x / r, -1, 1)) + FACE_YAWS[view];
  return {
    x: Math.sin(turn) * r,
    y: -y,
    facing: Math.cos(turn),
    // Never as thin as it truly is: a sliver of an eye reads as a mark.
    wide: Math.max(0.62, Math.cos(turn)) / Math.cos(Math.asin(x / r)),
  };
}
export const EYE = { x: 29, y: 104, w: 17, h: 20 };
export const MOUTH = { x: 1, y: 77 };
export const CHEEK = { x: 47, y: 82 };

/** Its heart hangs from the hoop, its tassel under that. */
export const CHARM = vec(0, 27, 62);
