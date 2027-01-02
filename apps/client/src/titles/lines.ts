/** Longer than this, a title takes two lines where its box is narrow. */
const ONE_LINE = 14;

/**
 * A title on two lines, parted at the space that leaves them most even; a
 * short title, or one without a space, stays on one. The break is in the
 * words themselves, not left to the box, so the box hugs the longer line and
 * the icons stand close to it.
 */
export function inTwoLines(words: string) {
  if (words.length <= ONE_LINE) return words;
  let best = -1;
  for (let at = words.indexOf(" "); at >= 0; at = words.indexOf(" ", at + 1)) {
    const uneven = (i: number) => Math.abs(words.length - 1 - 2 * i);
    if (best < 0 || uneven(at) < uneven(best)) best = at;
  }
  return best < 0 ? words : `${words.slice(0, best)}\n${words.slice(best + 1)}`;
}
