// What his feet kicked up: low puffs of dust in the sun, and a few motes.
import type { See, Vec } from "../../poster";

const SUNLIT = "255 236 196",
  SHADED = "206 164 116";
/** From his feet: x, z, how large, how thick. */
const PUFFS = [
  [-3.3, -0.4, 1.1, 0.5],
  [-2.5, -0.9, 0.8, 0.42],
  [3.0, -0.6, 1.0, 0.42],
  [3.8, 0.1, 1.3, 0.34],
  [-4.3, 0.4, 1.4, 0.3],
  [-1.9, -1.7, 0.55, 0.5],
  [1.7, -1.3, 0.6, 0.5],
  [2.4, 0.9, 1.5, 0.34],
] as const;
/** A puff is a few round heads, lit on their tops. */
const HEADS = [
  [0, 0.3, 1],
  [-0.62, 0.16, 0.7],
  [0.6, 0.18, 0.74],
  [0.24, 0.56, 0.56],
] as const;
const MOTES = 60;
/** How far to each side of him the air is clear. */
const CLEAR = 4.2;
const chance = (n: number) => {
  const v = Math.sin(n * 91.7) * 43758.5453;
  return v - Math.floor(v);
};

export function dust(c: CanvasRenderingContext2D, see: See, [x, , z]: Vec) {
  c.save();
  for (const [dx, dz, size, thick] of PUFFS)
    for (const [hx, hy, r] of HEADS) {
      const at = see([x + dx + hx * size, hy * size * 0.8, z + dz]),
        wide = r * size * 0.7 * at.unit,
        soft = c.createRadialGradient(
          at.x - wide * 0.25,
          at.y - wide * 0.3,
          0,
          at.x,
          at.y,
          wide,
        );
      soft.addColorStop(0, `rgb(${SUNLIT} / ${thick})`);
      soft.addColorStop(0.55, `rgb(${SHADED} / ${thick * 0.55})`);
      soft.addColorStop(1, `rgb(${SHADED} / 0)`);
      c.fillStyle = soft;
      c.beginPath();
      c.ellipse(at.x, at.y, wide, wide * 0.72, 0, 0, Math.PI * 2);
      c.fill();
    }
  for (let i = 0; i < MOTES; i++) {
    // None over him: on his wool or his face it is a speck.
    if (Math.abs(chance(i) - 0.5) * 15 < CLEAR) continue;
    const at = see([
        x + (chance(i) - 0.5) * 15,
        chance(i + 50) * 6,
        z - 2 + chance(i + 90) * 5,
      ]),
      r = (0.02 + 0.03 * chance(i + 130)) * at.unit;
    c.fillStyle = `rgb(${SUNLIT} / ${0.25 + 0.5 * chance(i + 170)})`;
    c.beginPath();
    c.arc(at.x, at.y, r, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
