/** What smells good, to be seen: two warm wisps that rise from it and bend
 *  toward a nose. */
import type { Point } from "../engine/arms";
import { mix } from "../engine/time";

const WARM = "#fff3cf",
  EDGE = "#c9772e";
/** How many points a wisp is drawn through, and how thick it is midway. */
const BITS = 24,
  THICK = 3;
/** Beside each other: how far, how much later the other one is, and how long
 *  each takes to go by. Each is a piece of the way, going up it. */
const WISPS = [
  { aside: -3, late: 0 },
  { aside: 5, late: 0.5 },
] as const;
const TAKES = 1.6,
  LONG = 0.62,
  WAVES = 2.8;

export function drawScent(
  c: CanvasRenderingContext2D,
  t: number,
  from: Point,
  nose: Point,
  /** How much of it there is, 0 to 1. */
  k: number,
) {
  if (k <= 0) return;
  c.save();
  c.lineCap = "round";
  for (const { aside, late } of WISPS) {
    const gone = (t / TAKES + late) % 1,
      alpha = k * Math.min(1, 1.5 * Math.sin(Math.PI * gone)),
      starts = gone * (1 - LONG);
    // Up from the thing, and over to the nose at last.
    const at = (bit: number): Point => {
      const u = starts + bit * LONG;
      return {
        x:
          mix(from.x + aside, nose.x + 5 + aside * 0.4, u ** 2) +
          WAVES * Math.sin(u * 8.5 - gone * 2),
        y: mix(from.y, nose.y - 2, u),
      };
    };
    for (const [style, more, share] of [
      [EDGE, 1.3, 0.75],
      [WARM, 0, 1],
    ] as const) {
      c.strokeStyle = style;
      for (let i = 0; i < BITS; i++) {
        const u = i / BITS,
          a = at(u),
          b = at((i + 1) / BITS);
        c.globalAlpha = alpha * share;
        c.lineWidth = THICK * Math.sin(Math.PI * (u + 0.5 / BITS)) + 0.3 + more;
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.stroke();
      }
    }
  }
  c.restore();
}
