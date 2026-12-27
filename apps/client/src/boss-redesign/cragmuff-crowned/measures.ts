// The crowned ram's measures, in the units it was modeled in, and how each
// drawn view turns its body, its head and its horns.
import {
  DEG,
  headViews,
  unit,
  vec,
  VIEWS,
  type Vec,
  type View,
} from "../kit/view";

/** How large it stands in the raid, of the model's own size. */
export const SIZE = 0.97;

export const BODY = { at: vec(0, 95, -22), size: vec(92, 56, 85) };
/** A place on its body, `toward` it from the middle, `out` past its skin. */
export function onWool(toward: Vec, out = 0): Vec {
  const { x, y, z } = unit(toward),
    { at, size } = BODY;
  return vec(
    at.x + x * (size.x + out),
    at.y + y * (size.y + out),
    at.z + z * (size.z + out),
  );
}
export const HEAD = vec(0, 134, 66);
/** Where its crown is jammed: its middle from the head's, and how it leans. */
export const CROWN = { at: vec(4, 84, -20), roll: -0.17, yaw: 0.16 };
/** The head's height on screen, the same in every view: its eyes keep one line. */
export const HEAD_Y = -134;
/** Where the crystal on its chest grows, and its middle: where it can be hurt. */
export const HEART = vec(0, 56, 70);
export const CORE = vec(0, 57, 78);
export const TAIL = vec(0, 111, -126);

export type Hip = "FL" | "FR" | "BL" | "BR";
/** A leg's length, from where it leaves the wool to the floor. */
export const LEG = 51;
export const HIPS: Record<Hip, Vec> = {
  FL: vec(37, LEG, 34),
  FR: vec(-37, LEG, 26),
  BL: vec(42, LEG, -72),
  BR: vec(-42, LEG, -64),
};
/** The head turns a little further to us than the body. */
export const HEAD_VIEWS: View[] = headViews([0, 33, 70, 135, 180], "up");
export const BODY_VIEWS = VIEWS;

/** How a view sets a horn: how far it is turned out, and its middle. */
export interface HornSet {
  turn: number;
  at: Vec;
}
const set = (turn: number, x: number, y: number, z: number): HornSet => ({
  turn: turn * DEG,
  at: vec(x, y, z),
});
/**
 * Each horn coils round its own middle, so it can be turned to show its coil
 * in every view: the ram's right horn (screen left from ahead), then its left.
 */
export const HORNS: Record<"right" | "left", HornSet>[] = [
  { right: set(0, 74, 12, -16), left: set(0, 74, 12, -16) },
  { right: set(12, 74, 12, -16), left: set(8, 72, 12, -18) },
  { right: set(58, 62, 14, -36), left: set(50, 62, 14, -34) },
  { right: set(70, 74, 12, -16), left: set(70, 74, 12, -16) },
  { right: set(0, 74, 12, -16), left: set(0, 74, 12, -16) },
];
