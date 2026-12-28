// What drips off Crackle's wires (canvas): drops as his rig draws them, falling
// plumb however he leans, and their rings where they land in his puddle.
import type { See, Vec } from "../../poster";

export interface Drip {
  /** The wire's end it fell from. */
  from: Vec;
  /** How far it has fallen, 0 to 1 of the way to the floor. */
  fallen: number;
  /** Its height in scene units. */
  tall: number;
}
const INK = "#1d2f7a";
export function drops(
  c: CanvasRenderingContext2D,
  see: See,
  drips: readonly Drip[],
) {
  c.save();
  c.lineJoin = "round";
  for (const { from, fallen, tall } of drips) {
    const { x, y, unit } = see([from[0], from[1] * (1 - fallen), from[2]]),
      h = tall * unit,
      r = h * 0.33,
      shape = new Path2D();
    shape.moveTo(x, y);
    shape.bezierCurveTo(
      x + r * 0.35,
      y + h * 0.3,
      x + r,
      y + h * 0.45,
      x + r,
      y + h * 0.68,
    );
    shape.arc(x, y + h * 0.68, r, 0, Math.PI);
    shape.bezierCurveTo(x - r, y + h * 0.45, x - r * 0.35, y + h * 0.3, x, y);
    const body = c.createLinearGradient(x - r, y, x + r, y + h);
    body.addColorStop(0, "#e4f8ff");
    body.addColorStop(0.5, "#6cc6ff");
    body.addColorStop(1, "#2a6fe0");
    c.fillStyle = body;
    c.fill(shape);
    c.strokeStyle = INK;
    c.lineWidth = 0.035 * unit;
    c.stroke(shape);
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.ellipse(x - r * 0.35, y + h * 0.6, r * 0.2, r * 0.34, 0.3, 0, 7);
    c.fill();
  }
  c.restore();
}
