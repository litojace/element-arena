/**
 * How the Plaza's square lies in the story's pictures of it (chapter 4's
 * last panel, chapters 5 and 7, the finale): seen at eye level from the
 * south, the wishing fountain in the middle. Everything on the ground is
 * placed on the square's own floor, `x` to the right and `z` away from us,
 * in picture units at the fountain, and shrinks with distance from here.
 */
import { FRAME, HORIZON } from "../vale-frame";

export const HY = FRAME.h * HORIZON;
/** The eye: how far from the fountain, how high over the ground. */
const EYE = { far: 1400, up: 256 } as const;

export interface OnGround {
  x: number;
  y: number;
  /** How large a thing here looks (1 at the fountain). */
  s: number;
}

/** The floor's point (x, z) in the picture. */
export function onSquare(x: number, z: number): OnGround {
  const s = EYE.far / (EYE.far + z);
  return { x: FRAME.w / 2 + x * s, y: HY + EYE.up * s, s };
}

/** And back: the floor's point a picture's (x, y) shows, y below HY. */
export function floorAt(px: number, py: number) {
  const s = (py - HY) / EYE.up;
  return { x: (px - FRAME.w / 2) / s, z: EYE.far / s - EYE.far, s };
}

/** The Plaza's units (hub-art's sprites) in the picture's, at the fountain. */
export const PLAZA_UNIT = 2.55;

/** The square's round floor, and the ring of paving the basin stands on. */
export const SQUARE = { r: 1010, basin: 400 } as const;
