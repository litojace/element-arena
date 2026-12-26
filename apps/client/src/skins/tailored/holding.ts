import type { TailoredLayers } from "./types";

/**
 * A garment's sleeves with something in a paw, under the sleeve that holds it.
 * What is held says itself where it is in a raised paw, or that it isn't
 * there: held as at rest it would hang upside down.
 */
export const holding = (
  sleeves: TailoredLayers,
  { armL, armR }: TailoredLayers,
): TailoredLayers => ({
  ...sleeves,
  ...(armL && { armL: { ...sleeves.armL, ...armL } }),
  ...(armR && { armR: { ...sleeves.armR, ...armR } }),
});
