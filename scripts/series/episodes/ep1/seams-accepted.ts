/** Where two stretches of episode 1 that different pages film may meet a little
 *  apart (check-stretches.mts): in the film's seconds. Looked at, and let stand
 *  by the coordinator. */
const SEAMS = [
  // (Tails and a scarf, a degree and a half: less than they swing in a frame.)
  { at: 4.9, off: 0.05, turned: 0.03 },
] as const;
/** Is a part that is `off` and `turned` there by so much let stand? */
export const seamAccepted = (t: number, off: number, turned: number) =>
  SEAMS.some(
    (it) => Math.abs(it.at - t) < 0.01 && off <= it.off && turned <= it.turned,
  );
