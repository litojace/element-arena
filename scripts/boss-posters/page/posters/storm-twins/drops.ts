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
/** A crown's points: where round its foot (-1 to 1), how high, how far it leans. */
const POINTS = [
  [-0.7, 0.62, -0.42],
  [-0.05, 1, -0.08],
  [0.66, 0.74, 0.44],
] as const;
/** How thick a point is at its foot, halved, and the bead it ends in (of its width). */
const THICK = 0.26,
  BEAD = 0.13;
/** Drops loose over a crown: across, up, how large. */
const LOOSE = [
  [-0.95, 1.2, 0.14],
  [0.2, 1.5, 0.11],
  [1.15, 0.95, 0.09],
] as const;
export interface Crown {
  at: Vec;
  /** How far across its foot is, halved, in scene units. */
  wide: number;
}
/** Splashes, as thin water is: seen through, lit from above, brighter at its lip. */
export function crowns(
  c: CanvasRenderingContext2D,
  see: See,
  splashes: readonly Crown[],
) {
  c.save();
  c.lineJoin = c.lineCap = "round";
  for (const { at, wide } of splashes) {
    const { x, y, unit } = see(at),
      w = wide * unit,
      h = w * 1.7;
    c.save();
    c.translate(x, y);
    // The ring it pushes out, softer than the crown.
    c.filter = `blur(${w * 0.05}px)`;
    c.strokeStyle = "rgb(150 212 255 / 0.55)";
    c.lineWidth = w * 0.12;
    c.beginPath();
    c.ellipse(0, w * 0.04, w * 1.45, w * 0.32, 0, 0, Math.PI * 2);
    c.stroke();
    c.filter = "none";
    // A low bowl, and round-tipped points rising out of its lip.
    const cup = new Path2D();
    cup.ellipse(0, 0, w * 0.95, w * 0.24, 0, 0, Math.PI * 2);
    for (const [along, high, lean] of POINTS) {
      const [fx, tx, ty] = [along * w, (along + lean) * w, -high * h],
        [thick, bead] = [THICK * w, BEAD * w];
      cup.moveTo(fx - thick, 0);
      cup.quadraticCurveTo(fx - thick * 0.3, ty * 0.45, tx - bead, ty);
      cup.arc(tx, ty, bead, Math.PI, 0);
      cup.quadraticCurveTo(fx + thick * 0.35, ty * 0.45, fx + thick, 0);
      cup.closePath();
    }
    const water = c.createLinearGradient(0, -h, 0, w * 0.2);
    water.addColorStop(0, "rgb(226 246 255 / 0.95)");
    water.addColorStop(0.5, "rgb(112 192 255 / 0.62)");
    water.addColorStop(1, "rgb(40 104 226 / 0.28)");
    c.fillStyle = water;
    c.fill(cup);
    // Light along the near lip only.
    c.strokeStyle = "rgb(224 246 255 / 0.8)";
    c.lineWidth = w * 0.06;
    c.beginPath();
    c.ellipse(0, 0, w * 0.95, w * 0.24, 0, Math.PI * 0.08, Math.PI * 0.92);
    c.stroke();
    for (const [across, up, r] of LOOSE) {
      const bead = c.createRadialGradient(
        (across - r * 0.35) * w,
        -up * h - r * 0.35 * w,
        0,
        across * w,
        -up * h,
        r * w,
      );
      bead.addColorStop(0, "#ffffff");
      bead.addColorStop(1, "rgb(74 154 255 / 0.85)");
      c.fillStyle = bead;
      c.beginPath();
      c.arc(across * w, -up * h, r * w, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }
  c.restore();
}
