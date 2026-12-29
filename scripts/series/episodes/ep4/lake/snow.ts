/** Snow that lies on things: a soft white cap, blue below, light at its top.
 *  The pen is in cm. */
import { css, hex } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { INK, type Pen } from "../../ep2/kitchen/materials";

const WHITE = hex("#fbfdff"),
  BLUE = hex("#a9c0e0");
/** On a ledge from `x0` to `x1` at height `y`, `thick` at its middle; it hangs
 *  a little over both ends. */
export function snowOn(
  c: Pen,
  [x0, x1]: readonly [number, number],
  y: number,
  thick: number,
  { hangs = 1.5, lines = true, sag = 1.2 } = {},
) {
  const wide = x1 - x0,
    path = new Path2D();
  path.moveTo(x0 - hangs, y + sag);
  path.bezierCurveTo(
    ...([x0 - hangs, y - thick * 0.8] as const),
    ...([x0 + wide * 0.2, y - thick * 1.12] as const),
    ...([x0 + wide * 0.48, y - thick] as const),
  );
  path.bezierCurveTo(
    ...([x0 + wide * 0.74, y - thick * 0.94] as const),
    ...([x1 + hangs, y - thick * 0.7] as const),
    ...([x1 + hangs, y + sag] as const),
  );
  // Its lower edge hangs in soft bows.
  const bows = Math.max(2, Math.round(wide / 14));
  for (let i = bows; i > 0; i--) {
    const from = x0 - hangs + ((wide + 2 * hangs) * i) / bows,
      to = x0 - hangs + ((wide + 2 * hangs) * (i - 1)) / bows,
      low = y + sag + (i % 2 ? 1.4 : 0.5) * Math.min(2.2, thick * 0.3);
    path.quadraticCurveTo((from + to) / 2, low + sag * 0.6, to, y + sag);
  }
  path.closePath();
  const g = c.createLinearGradient(0, y - thick, 0, y + sag * 2);
  g.addColorStop(0, css(WHITE));
  g.addColorStop(0.55, "#e9f1fb");
  g.addColorStop(1, css(BLUE));
  c.fillStyle = g;
  c.fill(path);
  if (!lines) return;
  c.strokeStyle = INK;
  c.lineWidth = 0.7;
  c.globalAlpha = 0.65;
  c.stroke(path);
  c.globalAlpha = 1;
}
/** A heap of snow round the foot of something, `half` wide each way. */
export function heapAt(c: Pen, x: number, y: number, half: number, tall = 7) {
  const g = c.createLinearGradient(0, y - tall, 0, y + 3);
  g.addColorStop(0, "#fafdff");
  g.addColorStop(1, "#b9cde8");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - half, y + 2);
  c.bezierCurveTo(
    ...([x - half * 0.7, y - tall * 0.5] as const),
    ...([x - half * 0.35, y - tall * 1.15] as const),
    ...([x - half * 0.05, y - tall] as const),
  );
  c.bezierCurveTo(
    ...([x + half * 0.4, y - tall * 0.95] as const),
    ...([x + half * 0.72, y - tall * 0.3] as const),
    ...([x + half, y + 2] as const),
  );
  c.quadraticCurveTo(x, y + 5, x - half, y + 2);
  c.fill();
}
