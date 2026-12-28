// Drops off a wave (canvas): fine white beads with no line of their own.
import type { See, Vec } from "../../poster";

const random = (seed: number) => {
  const v = Math.sin(seed * 91.7) * 43758.5453;
  return v - Math.floor(v);
};
/** `many` drops thrown about `at`, as far as `reach`. */
export function spray(
  c: CanvasRenderingContext2D,
  see: See,
  at: Vec,
  reach: number,
  many: number,
) {
  for (let i = 0; i < many; i++) {
    const a = random(i) * Math.PI * 2,
      far = reach * Math.sqrt(random(i + 0.3)),
      { x, y, unit } = see([
        at[0] + Math.cos(a) * far * 1.5,
        at[1] + Math.sin(a) * far * 0.6,
        at[2] - 2 * random(i + 0.6),
      ]),
      r = unit * (0.03 + 0.09 * random(i + 0.9) ** 3);
    c.fillStyle = `rgba(244, 255, 252, ${0.55 + 0.4 * random(i + 0.8)})`;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
}
