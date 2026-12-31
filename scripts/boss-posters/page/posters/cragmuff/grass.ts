// Dry grass where the sand has gathered at a stone's foot, all of it leaning
// with the wind that carries the banner.
import type { See, Vec } from "../../poster";

const BLADES = 13,
  LIT = "rgb(246 206 116)",
  SHADED = "rgb(150 104 48)",
  INK = "rgb(84 50 28 / 0.75)";
const chance = (n: number) => {
  const v = Math.sin(n * 57.3) * 43758.5453;
  return v - Math.floor(v);
};
/** One clump with its root at `at`, its longest blade `tall` in the scene. */
export function grass(
  c: CanvasRenderingContext2D,
  see: See,
  at: Vec,
  tall: number,
) {
  const root = see(at),
    long = tall * root.unit;
  c.save();
  const shade = c.createRadialGradient(0, 0, 0, 0, 0, long * 0.7);
  shade.addColorStop(0, "rgb(70 40 22 / 0.5)");
  shade.addColorStop(1, "rgb(70 40 22 / 0)");
  c.translate(root.x, root.y);
  c.scale(1, 0.22);
  c.fillStyle = shade;
  c.fillRect(-long, -long, long * 2, long * 2);
  c.restore();
  c.save();
  c.lineJoin = "round";
  // The middle blades last: they stand before the others.
  const order = Array.from(
    { length: BLADES },
    (_, i) => (i / (BLADES - 1)) * 2 - 1,
  ).sort((a, b) => Math.abs(b) - Math.abs(a));
  for (const side of order) {
    const n = chance(side * 9 + at[0] * 3.1),
      high = long * (0.55 + 0.45 * n) * (1 - 0.35 * Math.abs(side)),
      foot = root.x + side * long * 0.16,
      tip = foot + side * long * 0.42 + high * 0.24,
      // Rooted in a round patch, not along a line.
      ground =
        root.y +
        long * 0.05 * (Math.sqrt(1 - side * side) * 1.6 - 0.8 + n * 0.5),
      thick = long * 0.032,
      bend = foot + side * long * 0.08,
      paint = c.createLinearGradient(0, ground, 0, ground - high);
    paint.addColorStop(0, SHADED);
    paint.addColorStop(0.7, LIT);
    c.beginPath();
    c.moveTo(foot - thick, ground);
    c.quadraticCurveTo(
      bend - thick * 0.6,
      ground - high * 0.65,
      tip,
      ground - high,
    );
    c.quadraticCurveTo(
      bend + thick * 1.4,
      ground - high * 0.6,
      foot + thick,
      ground,
    );
    c.closePath();
    c.fillStyle = paint;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = Math.max(0.7, long * 0.011);
    c.stroke();
  }
  c.restore();
}
