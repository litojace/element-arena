/**
 * Pearlwater Shallows' water when the tide is in (docs/story/chapter-2.md):
 * its edge round a thing that stands in it.
 */
import { css, rng, type Ctx, type RGB } from "./brush";

/**
 * The water lapping at the foot of something `w` wide standing at (x, y):
 * short bright strokes, none the same length, drifting off its sides.
 */
export function lapping(c: Ctx, x: number, y: number, w: number, col: RGB) {
  const r = rng(Math.round(x + y * 3));
  const n = 5 + Math.round(w / 46);
  for (let i = 0; i < n; i++) {
    const at = (i + r()) / n - 0.5;
    const len = w * (0.05 + r() * 0.09) + 8;
    const down = Math.min(9, w * 0.05) * (1 - (at * 2) ** 2) + r() * 8;
    c.beginPath();
    c.ellipse(
      x + at * w * 1.24,
      y + down,
      len,
      1.6 + r() * 1.8,
      0,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(col, 0.3 + r() * 0.5);
    c.fill();
  }
}
