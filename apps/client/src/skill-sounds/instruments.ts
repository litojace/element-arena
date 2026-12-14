/**
 * Small building blocks for the champions' own skill sounds (index.ts).
 * Each returns plain recipe layers (sfx.ts), so every sound plays through
 * playRecipe like any effect, within its limits (8 layers, 1.6 s).
 */
import type { NoiseLayer, SfxLayer, ToneLayer } from "../sfx";

type ToneOptions = Partial<
  Omit<ToneLayer, "tone" | "from" | "to" | "length" | "level">
>;
type NoiseOptions = Partial<
  Omit<NoiseLayer, "noise" | "filter" | "length" | "level">
>;

/** A tone gliding from one pitch to another. */
export function tone(
  wave: OscillatorType,
  from: number,
  to: number,
  length: number,
  level: number,
  options: ToneOptions = {},
): ToneLayer {
  return { tone: wave, from, to, length, level, ...options };
}

/** Filtered noise whose filter sweeps from one cutoff to another. */
export function noise(
  type: BiquadFilterType,
  from: number,
  to: number,
  length: number,
  level: number,
  options: NoiseOptions & { q?: number } = {},
): NoiseLayer {
  const { q, ...rest } = options;
  return {
    noise: true,
    filter: { type, from, to, q: q ?? 0.8 },
    length,
    level,
    ...rest,
  };
}

/** A short struck sine: a chime, a ping, a sparkle. */
export function ping(
  hz: number,
  at: number,
  length: number,
  level: number,
): ToneLayer {
  return tone("sine", hz, hz * 0.995, length, level, { at, attack: 0.003 });
}

/**
 * Struck glass or ice: a sine with its inharmonic partial (×2.76, as a
 * free bar rings), the partial shorter and softer. Two layers.
 */
export function glass(
  hz: number,
  at: number,
  length: number,
  level: number,
): SfxLayer[] {
  return [
    ping(hz, at, length, level),
    tone("sine", hz * 2.76, hz * 2.75, length * 0.55, level * 0.45, {
      at,
      attack: 0.002,
    }),
  ];
}

/** A body thump: starts high and drops fast, as a drum's does (phones play the start). */
export function thump(
  from: number,
  to: number,
  at: number,
  length: number,
  level: number,
): ToneLayer {
  return tone("sine", from, to, length, level, { at, attack: 0.002 });
}

/** A dry crack (a snap of static, ice splitting, a twig). */
export function crack(
  at: number,
  length: number,
  level: number,
  hz = 5000,
): NoiseLayer {
  return noise("highpass", hz, hz * 0.55, length, level, {
    at,
    attack: 0.002,
    q: 0.7,
  });
}

/** A bubble: a sine sliding up fast ("bloop"). */
export function bubble(
  at: number,
  hz: number,
  length: number,
  level: number,
): ToneLayer {
  return tone("sine", hz, hz * 2.2, length, level, { at, attack: 0.003 });
}
