// Embers on the wind: small flakes of fire, each in its own soft glow.
import type { See, Vec } from "../../poster";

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
  for (let i = 0; i < many; i++) {
    const way = dice(i) ** 0.7,
      place = (k: number): Vec => [
        from[0] +
          wind[0] * reach * k +
          (dice(i + 90) - 0.5) * reach * 0.7 * (0.4 + k),
        from[1] +
          wind[1] * reach * k * (0.6 + k) +
          (dice(i + 50) - 0.5) * reach * 0.55 * (0.4 + k),
        from[2] + (dice(i + 20) - 0.5) * 3,
      ],
      at = see(place(way)),
      next = see(place(way + 0.02)),
      wide = at.unit * (0.016 + 0.034 * dice(i + 33) ** 2),
      bright = 0.95 - 0.45 * way;
    // A flake of fire, longer the way it blows, in a soft glow of its own.
    c.save();
    c.translate(at.x, at.y);
    c.rotate(
      Math.atan2(next.y - at.y, next.x - at.x) + (dice(i + 61) - 0.5) * 0.9,
    );
    c.scale(1.9, 1);
    const glow = c.createRadialGradient(0, 0, 0, 0, 0, wide * 3.6);
    glow.addColorStop(0, `rgb(255 240 190 / ${bright})`);
    glow.addColorStop(0.24, `rgb(255 196 96 / ${bright})`);
    glow.addColorStop(0.34, `rgb(255 110 40 / ${bright * 0.45})`);
    glow.addColorStop(1, "rgb(255 60 30 / 0)");
    c.fillStyle = glow;
    c.fillRect(-wide * 4, -wide * 4, wide * 8, wide * 8);
    c.restore();
  }
  c.restore();
}
