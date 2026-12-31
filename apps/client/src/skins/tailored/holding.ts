import type { TailoredLayer, TailoredLayers } from "./types";

/** What an arm holds, over its sleeve where it says so and else behind it. */
const inPaw = (
  sleeve: TailoredLayer | undefined,
  held: TailoredLayer,
): TailoredLayer => {
  const { over } = held,
    sewn = sleeve?.over,
    cuffEnds = sleeve?.cuffEnds;
  return {
    ...sleeve,
    ...held,
    over:
      over && sewn ? (k) => sewn(k) + over({ ...k, cuffEnds }) : (over ?? sewn),
  };
};
/**
 * A garment's sleeves with something in a paw: behind the sleeve that holds it,
 * or over its cuff in a closed paw (closed-paw.ts). What is held says itself
 * where it is in a raised paw, or that it isn't there: held as at rest it would
 * hang upside down.
 */
export const holding = (
  sleeves: TailoredLayers,
  { armL, armR }: TailoredLayers,
): TailoredLayers => ({
  ...sleeves,
  ...(armL && { armL: inPaw(sleeves.armL, armL) }),
  ...(armR && { armR: inPaw(sleeves.armR, armR) }),
});
