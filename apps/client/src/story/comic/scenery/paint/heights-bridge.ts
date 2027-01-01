/**
 * The night sky over Dozy Heights as chapter 4's clues have it, its moon high
 * on the right.
 */
import { type Ctx } from "./brush";
import { type HeightsLight } from "./heights-light";
import { type Moon } from "./heights-sky";
import { openSky } from "./heights-wide";

/** High on the right, over the Nest's foot: what Astrabun looks up at. */
export const NIGHT_MOON: Moon = { x: 2365, y: 226, r: 58, lit: -1 };

export const nightSky = (c: Ctx, light: HeightsLight) =>
  openSky(c, light, NIGHT_MOON);
