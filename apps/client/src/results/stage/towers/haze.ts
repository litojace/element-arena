/**
 * A low bank of haze round the far towers' feet, in the zone's own clouds'
 * color: where the sky behind them is bare they would hang in the air.
 */
import { paintKit } from "../../../arena-courts";
import type { SpireZoneTheme } from "../../../spire-court-art";
import { airOf, thin } from "./air";
import { FOOT } from "./plan";

/** About the middle of the platform's far edge, as the towers' own box. */
export const HAZE_BOX = { x: -800, y: FOOT - 130, w: 1600, h: 190 } as const;

/** One row of round tops, the farther the higher and the thinner. */
interface Row {
  /** Its tops' mean height, over the towers' feet. */
  over: number;
  /** Between two tops, and how much their size and height change. */
  step: number;
  uneven: number;
  alpha: number;
}
const ROWS: readonly Row[] = [
  { over: 78, step: 210, uneven: 26, alpha: 0.34 },
  { over: 52, step: 160, uneven: 18, alpha: 0.5 },
  { over: 28, step: 190, uneven: 14, alpha: 0.85 },
];

/** The row's outline from left to right, closed under the box. */
function outline(c: CanvasRenderingContext2D, { over, step, uneven }: Row) {
  const { x, y, w, h } = HAZE_BOX;
  c.beginPath();
  c.moveTo(x, y + h);
  for (let i = -1; i * step < w + step; i++) {
    // Two waves out of step: no two tops alike, the same every time.
    const wobble = Math.sin(i * 2.4 + step) * 0.6 + Math.sin(i * 1.1) * 0.4,
      half = step * (0.68 + 0.1 * wobble),
      top = FOOT - over - uneven * wobble;
    c.ellipse(
      x + i * step,
      top + half * 0.42,
      half,
      half * 0.42,
      0,
      Math.PI,
      0,
    );
  }
  c.lineTo(x + w, y + h);
  c.closePath();
}

export function paintHaze(
  c: CanvasRenderingContext2D,
  t: SpireZoneTheme,
  floor: number,
) {
  const { clouds, dark } = airOf(t, floor),
    // A dark zone's clouds are nearly its sky: theirs has caught some light.
    haze = paintKit.mix(clouds, "#ffffff", 0.22 * dark);
  for (const row of ROWS) {
    const lit = c.createLinearGradient(0, FOOT - row.over - 30, 0, FOOT + 20);
    lit.addColorStop(0, thin(haze, row.alpha));
    lit.addColorStop(1, thin(haze, Math.min(1, row.alpha * 1.15)));
    c.fillStyle = lit;
    outline(c, row);
    c.fill();
  }
}
