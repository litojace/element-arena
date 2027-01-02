/**
 * Where things lie in a painted picture of the Roots' hall
 * (scripts/comic-blender/root_hall), in the frame every wide picture shares
 * (vale-frame.ts). One small light stands on the floor in the middle: what
 * is painted turns its lit side to it, and the light itself is drawn live.
 */
import { FRAME } from "./vale-frame";

export const HALL = {
  /** The eye's height: ceiling and floor run back towards it. */
  eye: FRAME.h * 0.48,
  /** The one light, on the floor in the middle. */
  light: { x: FRAME.w * 0.5, y: FRAME.h * 0.7 },
  /** The round wall: where it meets floor and ceiling, middle and sides. */
  foot: { middle: FRAME.h * 0.655, sides: FRAME.h * 0.735 },
  top: { middle: FRAME.h * 0.225, sides: FRAME.h * 0.12 },
} as const;

/** 0 in the hall's middle to 1 at the frame's sides. */
const across = (x: number) =>
  Math.min(1, Math.abs(x - FRAME.w / 2) / (FRAME.w / 2));
const round = (at: { middle: number; sides: number }) => (x: number) =>
  at.sides + (at.middle - at.sides) * Math.sqrt(1 - across(x) ** 2);

/** Where the wall meets the floor, and the ceiling, at a picture's x. */
export const wallFoot = round(HALL.foot);
export const wallTop = round(HALL.top);
