// Crackle's water (canvas): drops as his rig draws them, off his wires and
// flung from his hem, and the small crowns they throw up in his puddle.
import type { See, Vec } from "../../poster";

export interface Drop {
  at: Vec;
  /** Degrees its thin end leans from upright, clockwise. */
  turn: number;
  /** Its height in scene units. */
  tall: number;
}
const INK = "#1d2f7a";
function drawDrop(c: CanvasRenderingContext2D, h: number, pen: number) {
  const r = h * 0.33,
    shape = new Path2D();
  shape.moveTo(0, -h / 2);
  shape.bezierCurveTo(r * 0.35, -h * 0.2, r, -h * 0.05, r, h * 0.18);
  shape.arc(0, h * 0.18, r, 0, Math.PI);
  shape.bezierCurveTo(-r, -h * 0.05, -r * 0.35, -h * 0.2, 0, -h / 2);
  const body = c.createLinearGradient(-r, -h / 2, r, h / 2);
  body.addColorStop(0, "#e4f8ff");
  body.addColorStop(0.5, "#6cc6ff");
  body.addColorStop(1, "#2a6fe0");
  c.fillStyle = body;
  c.fill(shape);
  c.strokeStyle = INK;
  c.lineWidth = pen;
  c.stroke(shape);
  c.fillStyle = "#ffffff";
  c.beginPath();
  c.ellipse(-r * 0.35, h * 0.1, r * 0.2, r * 0.34, 0.3, 0, Math.PI * 2);
  c.fill();
}
export function drops(
  c: CanvasRenderingContext2D,
  see: See,
  falling: readonly Drop[],
) {
  c.save();
  c.lineJoin = "round";
  for (const { at, turn, tall } of falling) {
    const { x, y, unit } = see(at);
    c.save();
    c.translate(x, y);
    c.rotate((turn * Math.PI) / 180);
    drawDrop(c, tall * unit, Math.min(0.035, tall * 0.1) * unit);
    c.restore();
  }
  c.restore();
}
/** The jets of a crown: which way (degrees from upright) and how high. */
const JETS = [
  [-52, 0.7],
  [-18, 1.1],
  [20, 0.9],
  [55, 0.62],
] as const;
export function crowns(
  c: CanvasRenderingContext2D,
  see: See,
  at: readonly Vec[],
) {
  c.save();
  c.lineCap = "round";
  for (const spot of at) {
    const { x, y, unit } = see(spot),
      high = 0.34 * unit;
    c.strokeStyle = "rgb(190 232 255 / 0.95)";
    c.lineWidth = 0.035 * unit;
    c.beginPath();
    c.ellipse(x, y, 0.3 * unit, 0.07 * unit, 0, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = "#dff5ff";
    for (const [turn, tall] of JETS) {
      const a = (turn * Math.PI) / 180,
        [dx, dy] = [Math.sin(a), -Math.cos(a)],
        foot = { x: x + dx * 0.16 * unit, y: y - 0.01 * unit },
        tip = { x: foot.x + dx * high * tall, y: foot.y + dy * high * tall };
      c.beginPath();
      c.moveTo(foot.x - 0.045 * unit, foot.y);
      c.quadraticCurveTo(foot.x, foot.y - high * 0.3, tip.x, tip.y);
      c.quadraticCurveTo(
        foot.x + 0.03 * unit,
        foot.y - high * 0.3,
        foot.x + 0.045 * unit,
        foot.y,
      );
      c.fill();
      c.beginPath();
      c.arc(
        tip.x + dx * 0.07 * unit,
        tip.y + dy * 0.07 * unit,
        0.028 * unit,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
  }
  c.restore();
}
