/** Two colors multiplied, as one tint over another. */
export const through = (a: number, b: number) =>
  [16, 8, 0].reduce(
    (sum, at) =>
      sum | (Math.round((((a >> at) & 255) * ((b >> at) & 255)) / 255) << at),
    0,
  );
/** One tint turning into another. */
export const mixed = (a: number, b: number, k: number) =>
  [16, 8, 0].reduce((sum, at) => {
    const [p, q] = [(a >> at) & 255, (b >> at) & 255];
    return sum | (Math.round(p + (q - p) * k) << at);
  }, 0);
