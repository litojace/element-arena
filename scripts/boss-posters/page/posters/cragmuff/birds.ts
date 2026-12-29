// A few birds the crash put up, far off over the ruins: they tell how large it all is.
import type { See, Vec } from "../../poster";

/** From the middle of the flock: across, up, how wide its wings are, how far they are raised. */
const FLOCK = [
  [0, 0, 1, 0.5],
  [1.5, 0.75, 0.8, 0.15],
  [2.5, 0.1, 0.9, 0.62],
  [3.6, 1.15, 0.65, 0.35],
  [-1.3, 0.95, 0.7, 0.1],
] as const;
export function birds(c: CanvasRenderingContext2D, see: See, at: Vec) {
  c.save();
  c.fillStyle = "rgb(74 58 84 / 0.85)";
  for (const [x, y, wide, raised] of FLOCK) {
    const middle = see([at[0] + x, at[1] + y, at[2]]),
      half = wide * 0.5 * middle.unit,
      up = half * raised;
    // Each wing: out along its front edge, and back along a thinner one.
    c.beginPath();
    for (const side of [-1, 1]) {
      c.moveTo(middle.x, middle.y);
      c.quadraticCurveTo(
        middle.x + side * half * 0.4,
        middle.y - up - half * 0.22,
        middle.x + side * half,
        middle.y - up * 0.7,
      );
      c.quadraticCurveTo(
        middle.x + side * half * 0.45,
        middle.y - up * 0.7,
        middle.x,
        middle.y + half * 0.16,
      );
    }
    c.fill();
  }
  c.restore();
}
