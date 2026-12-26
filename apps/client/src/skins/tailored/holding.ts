import type { TailoredLayers, TailorView } from "./types";

/**
 * A garment's sleeves with something in a paw, under the sleeve that holds it.
 * A raised paw is empty: what it holds at rest would hang upside down.
 */
export const holding = (
  { arms }: TailorView,
  sleeves: TailoredLayers,
  { armL, armR }: TailoredLayers,
): TailoredLayers =>
  arms === "raised"
    ? sleeves
    : {
        ...sleeves,
        ...(armL && { armL: { ...sleeves.armL, ...armL } }),
        ...(armR && { armR: { ...sleeves.armR, ...armR } }),
      };
