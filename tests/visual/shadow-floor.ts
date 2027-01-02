// How much of Inkpurr's shadow must show past him (inkpurr.spec.ts).
/** The least to see, in square units, by where the shadow falls (degrees).
 * They are the most the first 2.0 design showed. */
export const FLOOR: Readonly<Record<number, number>> = {
  0: 14878,
  45: 15337,
  90: 15566,
  135: 15557,
  180: 14681,
  225: 8463,
  270: 6191,
  315: 7640,
};
