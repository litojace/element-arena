/**
 * One-point perspective for the Prism Promenade and the Sun Atrium: a
 * place is laid out in ground units (across, up, away from the eye) and
 * drawn where the eye sees it. At `NEAR` away one ground unit is one frame
 * unit, about where the cast stands (vale-frame.ts ROAD_TOP–ROAD_BOTTOM).
 */
import { FRAME, HORIZON } from "../vale-frame";
import { clamp01, ink, mix, tone, type Ctx, type RGB } from "./brush";

export const NEAR = 900;
/** The eye's height over the ground, in ground units. */
export const EYE = 234;

/** Air between the eye and what it sees. */
export interface Air {
  haze: RGB;
  /** How far away half of a color is haze. */
  half: number;
  /** Where the light comes from: +1 the far end's middle, -1 none of it. */
  glare: boolean;
}

export interface View {
  /** The vanishing point, across the frame. */
  vx: number;
  horizon: number;
  air: Air;
}
export const viewFrom = (vx: number, air: Air): View => ({
  vx,
  horizon: FRAME.h * HORIZON,
  air,
});

/** Ground units to frame units at `d` away. */
export const scaleAt = (d: number) => NEAR / d;
/** Where the eye sees the point `x` across, `up` high, `d` away. */
export const see = (
  v: View,
  x: number,
  up: number,
  d: number,
): [number, number] => {
  const s = scaleAt(d);
  return [v.vx + x * s, v.horizon + (EYE - up) * s];
};
/** The ground seen at a frame point under the horizon. */
export const groundAt = (v: View, px: number, py: number) => {
  const s = Math.max(0.02, (py - v.horizon) / EYE);
  return { x: (px - v.vx) / s, d: NEAR / s, s };
};
/** How much of a color distance has turned to haze, 0 to 1. */
export const hazeAt = (v: View, d: number) => {
  const past = Math.max(0, d - NEAR);
  return clamp01(1 - 0.5 ** (past / v.air.half));
};
export const airy = (v: View, col: RGB, d: number): RGB =>
  mix(col, v.air.haze, hazeAt(v, d));

/** The pen on something scaled by `s`: thinner far off, never gone. */
export const inkAt = (c: Ctx, s: number, w = 2.4, a = 0.8) =>
  ink(c, (w * Math.max(0.5, Math.min(1.15, Math.sqrt(s)))) / s, a);

/** Turned toward the light at `side` of -1 (its shade) to 1 (full on it). */
export const lit = (col: RGB, side: number) => tone(col, side * 0.34);
