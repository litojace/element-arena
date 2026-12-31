/**
 * Where the root court lies in the Roots' hall: its painters
 * (roots-court*.ts) work in the hall's own coordinates, its one light in
 * the middle of the court, so the hall's brushes light everything the
 * right way.
 */
import { ROOTS_COURT } from "../roots-court-frame";
import { HALL } from "../roots-frame";
import { K } from "../../../../courts/kit";
import { type RGB } from "./brush";

/** The court and the world round it, world px. */
export const COURT = ROOTS_COURT.court;
export const WORLD = ROOTS_COURT.world;
/** World px to the hall's: the court's middle is where the light stands. */
export const OFF = {
  x: HALL.light.x - COURT.w / 2,
  y: HALL.light.y - COURT.h / 2,
};
/** The court's sides, in the hall's px. */
export const LEFT = OFF.x,
  TOP = OFF.y,
  RIGHT = OFF.x + COURT.w,
  FOOT = OFF.y + COURT.h;
export const { light } = HALL;
/** The ground's squash, as the camera has it (courts/kit.ts K). */
export const FLAT = K;
export const near1 = (k: number) => Math.max(-1, Math.min(1, k));
export const solid = (col: RGB): [number, number, number, number] => [
  ...col,
  255,
];

/** How far out of the court a point lies, px (0 on it). */
export const outside = (x: number, y: number) =>
  Math.hypot(Math.max(LEFT - x, 0, x - RIGHT), Math.max(TOP - y, 0, y - FOOT));
/** How far a point of the floor is from the light, as the floor lies. */
export const away = (x: number, y: number) =>
  Math.hypot(x - light.x, (y - light.y) / FLAT);
