import { expect } from "vitest";
import {
  isNoise,
  sfxLength,
  SFX_MAX_GAIN,
  SFX_MAX_LAYERS,
  SFX_MAX_SECONDS,
  type SfxRecipe,
} from "../../apps/client/src/sfx";

/** A recipe Web Audio can play: short, few layers, audible pitches. */
export function playable(recipe: SfxRecipe, name: string) {
  expect(recipe.layers.length, name).toBeGreaterThan(0);
  expect(recipe.layers.length, name).toBeLessThanOrEqual(SFX_MAX_LAYERS);
  expect(sfxLength(recipe), name).toBeLessThanOrEqual(SFX_MAX_SECONDS);
  expect(recipe.gain ?? 1, name).toBeGreaterThan(0);
  expect(recipe.gain ?? 1, name).toBeLessThanOrEqual(SFX_MAX_GAIN);
  for (const layer of recipe.layers) {
    expect(layer.length, name).toBeGreaterThan(0.01);
    expect(layer.level, name).toBeGreaterThan(0);
    expect(layer.level, name).toBeLessThanOrEqual(1);
    expect((layer.attack ?? 0.004) < layer.length, name).toBe(true);
    const hz = isNoise(layer)
      ? [layer.filter.from, layer.filter.to]
      : [layer.from, layer.to, ...(layer.filter ? [layer.filter.from] : [])];
    for (const f of hz) {
      expect(Number.isFinite(f), name).toBe(true);
      expect(f, name).toBeGreaterThanOrEqual(20);
      expect(f, name).toBeLessThan(18000);
    }
  }
}
