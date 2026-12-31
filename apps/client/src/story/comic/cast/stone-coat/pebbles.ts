/** The pebbles your poke shakes off Terradon's stone, down its near side. */
import { GROUND, eased } from "./frame";

const GRAVITY = 1500;
/** Where each comes loose, when (ms from the poke), how big, and which way. */
const PEBBLES = [
  { x: 88, y: 330, at: 20, r: 9, vx: -46 },
  { x: 104, y: 262, at: 90, r: 6, vx: -70 },
  { x: 150, y: 180, at: 170, r: 8, vx: -84 },
  { x: 74, y: 400, at: 210, r: 7, vx: -30 },
  { x: 128, y: 214, at: 330, r: 5, vx: -60 },
  { x: 92, y: 306, at: 430, r: 6, vx: -52 },
] as const;
/** How long one lies there before it is gone, s. */
const LIES = 0.7;

export function drawPebbles(g: CanvasRenderingContext2D, t: number) {
  for (const { x, y, at, r, vx } of PEBBLES) {
    const s = (t - at) / 1000;
    const down = Math.sqrt((2 * (GROUND - r - y)) / GRAVITY);
    if (s < 0 || s > down + LIES) continue;
    const k = Math.min(s, down);
    g.save();
    g.globalAlpha *=
      eased(s, 0, 0.05) * (1 - eased(s, down + LIES - 0.3, down + LIES));
    g.translate(x + vx * k, y + (GRAVITY * k * k) / 2);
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
