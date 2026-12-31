/**
 * What a cue's stand-in recipe is built from (docs/story-comics.md, "A new
 * sound"): a rush of air or water, a bubble, a bell, and the recipe itself.
 */
import type { NoiseLayer, SfxRecipe, ToneLayer } from "../../../sfx";
import { fromDb } from "../../../sfx-recipes";

/** Water, wind, cloth: filtered noise that swells and goes. */
export const rush = (
  length: number,
  from: number,
  to: number,
  level: number,
  more: Partial<NoiseLayer> = {},
): NoiseLayer => ({
  noise: true,
  length,
  attack: length * 0.4,
  level,
  filter: { type: "bandpass", from, to, q: 0.8 },
  ...more,
});
/** A bubble or a drop: a short sine that bends up. */
export const bubble = (
  at: number,
  hz: number,
  level: number,
  length = 0.07,
): ToneLayer => ({
  tone: "sine",
  at,
  from: hz,
  to: hz * 1.5,
  length,
  attack: 0.008,
  level,
});
/** A bell's note: its pitch, struck and left to ring. */
export const ring = (
  at: number,
  hz: number,
  level: number,
  length: number,
): ToneLayer => ({
  tone: "sine",
  at,
  from: hz,
  to: hz,
  length,
  attack: 0.003,
  level,
});
export const recipe = (
  db: number,
  ...layers: SfxRecipe["layers"]
): SfxRecipe => ({
  gain: fromDb(db),
  layers,
});
