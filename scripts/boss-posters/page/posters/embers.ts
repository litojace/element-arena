// Embers on the wind: small, soft, each trailing where it came from.
import type { See, Vec } from "../poster";

export interface Embers {
  from: Vec;
  /** Which way they blow. */
  wind: Vec;
  /** How far they get. */
  reach: number;
  many: number;
}
/** A repeatable 0 to 1. */
const dice = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
export function embers(
  c: CanvasRenderingContext2D,
  see: See,
  { from, wind, reach, many }: Embers,
) {
  c.save();
  c.globalCompositeOperation = "screen";
  c.lineCap = "round";
  for (let i = 0; i < many; i++) {
    const way = dice(i) ** 0.7,
      place = (k: number): Vec => [
        from[0] + wind[0] * reach * k + (dice(i + 90) - 0.5) * reach * 0.7 * (0.4 + k),
        from[1] + wind[1] * reach * k * (0.6 + k) + (dice(i + 50) - 0.5) * reach * 0.55 * (0.4 + k),
        from[2] + (dice(i + 20) - 0.5) * 3,
      ],
      head = see(place(way)),
      tail = see(place(way - 0.02 - 0.03 * dice(i + 7))),
      wide = head.unit * (0.018 + 0.03 * dice(i + 33) ** 2),
      bright = 0.95 - 0.45 * way;
    const streak = c.createLinearGradient(tail.x, tail.y, head.x, head.y);
    streak.addColorStop(0, "rgb(255 90 40 / 0)");
    streak.addColorStop(1, `rgb(255 190 90 / ${bright})`);
    c.strokeStyle = streak;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(tail.x, tail.y);
    c.lineTo(head.x, head.y);
    c.stroke();
    const glow = c.createRadialGradient(head.x, head.y, 0, head.x, head.y, wide * 3.4);
    glow.addColorStop(0, `rgb(255 236 180 / ${bright})`);
    glow.addColorStop(0.28, `rgb(255 150 60 / ${bright * 0.6})`);
    glow.addColorStop(1, "rgb(255 70 30 / 0)");
    c.fillStyle = glow;
    c.fillRect(head.x - wide * 4, head.y - wide * 4, wide * 8, wide * 8);
  }
  c.restore();
}
