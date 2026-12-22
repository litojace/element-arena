/**
 * How far a brow goes out and toward the nose (of the eye's half), how high
 * its outer end is over the middle, and how far down it sits.
 */
const BROW = { out: 1, inward: 0.85, rise: 5, down: 0 };
/** On a redesigned face, short of its ears, its horns and what sits on its brow. */
const SHORT_BROW = { out: 0.36, inward: 0.7, rise: 1.8, down: 3.8 };
/** A determined brow over an eye `w` by `h` at `x` (the "focus" expression). */
export function focusBrow(
  { x, w, h }: { x: number; w: number; h: number },
  /** Which way the nose is: 1 or -1. */
  toNose: number,
  ink: string,
  short: boolean,
) {
  const { out, inward, rise, down } = short ? SHORT_BROW : BROW,
    y = 93 - h - 3 + down;
  return `<path d="M${x - toNose * w * out} ${y - rise}L${x + toNose * w * inward} ${y + 2}" stroke="${ink}" stroke-width="4.4" stroke-linecap="round" fill="none"/>`;
}
