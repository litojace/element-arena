/** When a box on a head would tip off it: the numbers only, for
 *  on-the-head-check.ts and its test. */
/** So far the two may be apart, of how wide the head is: it rocks a little. */
const APART = 0.2;
/** Fainter than this, of 255, is not the head's own. */
const FAINT = 128;

/** The middle and the ends of what a picture shows, column by column. */
export function weighed({
  data,
  width,
  height,
}: Pick<ImageData, "data" | "width" | "height">) {
  let [all, along, from, to] = [0, 0, width, 0];
  for (let x = 0; x < width; x++) {
    let column = 0;
    for (let y = 0; y < height; y++)
      if (data[(y * width + x) * 4 + 3] > FAINT) column++;
    if (!column) continue;
    all += column;
    along += column * (x + 0.5);
    from = Math.min(from, x);
    to = x + 1;
  }
  if (!all) throw new Error("No head is drawn to weigh");
  return { middle: along / all, wide: to - from };
}
/** What is wrong with where the box stands, if anything. */
export function tippingFault(
  box: number,
  head: { middle: number; wide: number },
): string | undefined {
  const apart = Math.abs(box - head.middle) / head.wide;
  return apart > APART
    ? `the box would tip: its middle is ${(apart * 100).toFixed(0)}% of the head's width beside the head's`
    : undefined;
}
