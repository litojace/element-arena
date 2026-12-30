/** Where episode 1 changes shots under one lens and is another picture all the
 *  same, in the film's seconds: check-seams.mts lets those be. Each was looked
 *  at, the frame before it and the frame after. */
const SEAMS_MEANT = [
  { at: 137, why: "out of the black, into the morning after" },
] as const;
export const seamMeantAt = (at: number) =>
  SEAMS_MEANT.find((it) => Math.abs(it.at - at) < 0.01);
