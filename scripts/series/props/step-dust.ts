/** The dust of quick feet: a puff where one pushed off, that stays there with
 *  the road, swells, and thins. */
import type { Point } from "../engine/arms";

export const PUFF_LASTS = 0.55;
/** From the ground up: how far across each ball of it is, and how high. */
const BALLS = [
  { across: -7, up: 1, round: 6.5 },
  { across: 2, up: 4, round: 8 },
  { across: 9, up: 1.5, round: 5 },
] as const;

export function drawPuffs(
  c: CanvasRenderingContext2D,
  puffs: readonly (Point & { age: number })[],
) {
  c.save();
  for (const { x, y, age } of puffs) {
    const k = age / PUFF_LASTS;
    if (k < 0 || k >= 1) continue;
    const swells = 0.35 + 0.85 * Math.sqrt(k);
    for (const [color, grown] of [
      ["#8a6a42", 1.1],
      ["#ecd9b0", 0],
    ] as const) {
      c.fillStyle = color;
      c.globalAlpha = Math.min(1, age * 14) * (1 - k) * 0.7;
      c.beginPath();
      for (const { across, up, round } of BALLS) {
        const r = round * swells + grown,
          at = x + across * swells * 1.2,
          high = y - up * swells - 9 * k;
        c.moveTo(at + r, high);
        c.arc(at, high, r, 0, 7);
      }
      c.fill();
    }
  }
  c.restore();
}
