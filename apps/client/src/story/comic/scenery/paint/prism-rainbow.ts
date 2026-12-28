/**
 * Prismell's rainbow as the whole chapter shows it: red to violet, and the
 * one band that has stayed gray since that night. On the garden's hedge
 * (mirror-garden-wide.ts), across the Atrium (sun-atrium-rainbow.ts) and
 * before its doors in the photo (atrium-front.ts).
 */
import { FRAME } from "../vale-frame";
import { clamp01, fbm, mix, texture, type Ctx, type RGB } from "./brush";
import { GRAYS } from "./promenade-palette";

/** Which of its seven bands is gray: the fourth. */
export const GRAY_BAND = 3;
export const RAINBOW: readonly RGB[] = [
  [255, 122, 122],
  [255, 176, 96],
  [255, 226, 110],
  GRAYS[GRAY_BAND],
  [112, 214, 220],
  [120, 158, 250],
  [196, 132, 240],
];

/** A round arch of light: its middle, its red edge's reach, a band's width. */
export interface ArchPlace {
  x: number;
  y: number;
  outer: number;
  band: number;
  /** The floor its feet melt into, from where to where. */
  feet: { from: number; to: number };
  /** How thick its colors lie on what is behind them, 0 to 1. */
  thick: number;
}

/** The arch, each band in `colour(i)`; no colour: that band is left out. */
export function rainbowArch(
  c: Ctx,
  { x, y, outer, band, feet, thick }: ArchPlace,
  colour: (band: number) => RGB | undefined,
) {
  type Pixel = [number, number, number, number];
  texture(c, 0, 0, FRAME.w, feet.to, 2, (px, py): Pixel => {
    const b = (outer - Math.hypot(px - x, py - y)) / band;
    if (b < 0 || b >= RAINBOW.length) return [0, 0, 0, 0];
    const i = Math.floor(b),
      f = b - i;
    const own = colour(i);
    if (!own) return [0, 0, 0, 0];
    const next = colour(i + 1);
    const col = next ? mix(own, next, clamp01((f - 0.6) / 0.4) * 0.5) : own;
    const rim = clamp01(Math.min(b, RAINBOW.length - b) * 2.4);
    const foot = clamp01((feet.to - py) / (feet.to - feet.from));
    // Light in dusty air: never quite even.
    const air = 0.9 + (fbm(px / 160, py / 120, 99, 3) - 0.5) * 0.34;
    // The gray one is the thickest: nothing behind it may tint it.
    const lies = i === GRAY_BAND ? 0.97 : thick * clamp01(air);
    return [...col, 255 * lies * rim * foot];
  });
}
