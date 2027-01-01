/** The pebbles your poke shakes off Terradon's stone, down its near side. */
import { eased } from "./frame";
import { PEBBLES, PEBBLE_GRAVITY, pebbleFalls } from "./times";

/** How long one lies there before it is gone, s. */
const LIES = 0.7;

export function drawPebbles(g: CanvasRenderingContext2D, t: number) {
  for (const pebble of PEBBLES) {
    const { x, y, at, r, vx } = pebble;
    const s = (t - at) / 1000;
    const down = pebbleFalls(pebble);
    if (s < 0 || s > down + LIES) continue;
    const k = Math.min(s, down);
    g.save();
    g.globalAlpha *=
      eased(s, 0, 0.05) * (1 - eased(s, down + LIES - 0.3, down + LIES));
    g.translate(x + vx * k, y + (PEBBLE_GRAVITY * k * k) / 2);
    g.rotate(vx * k * 0.08);
    g.beginPath();
    g.moveTo(-r, r * 0.3);
    g.lineTo(-r * 0.5, -r * 0.8);
    g.lineTo(r * 0.6, -r * 0.7);
    g.lineTo(r, r * 0.2);
    g.lineTo(r * 0.3, r * 0.8);
    g.closePath();
    g.fillStyle = "#cfae74";
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = "#5b4632";
    g.stroke();
    g.restore();
  }
}
