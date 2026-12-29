/** When the Octave entrance's seed lands, for its drawing and its sound (s). */
export const FIRST = 0.42;
/** From one stump to the next. */
export const STEP = 0.115;
/** On the `i`th stump, from 0. */
export const seedLands = (i: number) => FIRST + STEP * i;
