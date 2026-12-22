/**
 * Prismell's rainbow as the whole chapter shows it: red to violet, and the
 * one band that has stayed gray since that night. On the garden's hedge
 * (mirror-garden-wide.ts) and across the Atrium (sun-atrium-rainbow.ts).
 */
import type { RGB } from "./brush";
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
