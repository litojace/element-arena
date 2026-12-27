// What a piece can never show: the part a piece fixed over it always covers
// (the far horn behind the near one, a leg's top under the wool), and the
// root of a swinging piece deep behind the one it hangs from. It is wiped, so
// the piece's cells close in on what is seen.
import type { AlphaMap } from "./cells";

/** At least this opaque, of 255, a pixel hides what is under it. */
const SOLID = 250;

/** Which pixels a cover hides, but for `margin` pixels inside its edge. */
export function hiddenBy({ w, h, at: alpha }: AlphaMap, margin: number) {
  // How many solid pixels lie above and left of each: any box's count is
  // then four look-ups.
  const sums = new Uint32Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      sums[(y + 1) * (w + 1) + x + 1] =
        (alpha[y * w + x] >= SOLID ? 1 : 0) +
        sums[y * (w + 1) + x + 1] +
        sums[(y + 1) * (w + 1) + x] -
        sums[y * (w + 1) + x];
  const side = 2 * margin + 1;
  return Array.from({ length: w * h }, (_, i) => {
    const x = (i % w) - margin,
      y = Math.floor(i / w) - margin;
    if (x < 0 || y < 0 || x + side > w || y + side > h) return false;
    const at = (cx: number, cy: number) => sums[cy * (w + 1) + cx];
    return (
      at(x + side, y + side) - at(x, y + side) - at(x + side, y) + at(x, y) ===
      side * side
    );
  });
}

/** How far a cover reaches round a point before its edge, in pixels. */
export function reachRound(
  { w, h, at: alpha }: AlphaMap,
  x: number,
  y: number,
) {
  let reach = Math.min(x, y, w - x, h - y);
  if (reach <= 0) return 0;
  for (let cy = 0; cy < h; cy++)
    for (let cx = 0; cx < w; cx++)
      if (alpha[cy * w + cx] < SOLID)
        reach = Math.min(reach, Math.hypot(cx - x, cy - y));
  return reach;
}
