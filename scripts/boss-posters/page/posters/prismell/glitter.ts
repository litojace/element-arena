// Where a beam meets a mirror of the ball square on, it flashes back at us: a
// few four-pointed glints, drawn over the finished picture.
import type { See, Vec } from "../../poster";

/** On the ball, from its middle in parts of its reach: across, up, and how large. */
const GLINTS = [
  [-0.62, 0.62, 1],
  [0.2, 0.86, 0.6],
  [-0.9, -0.12, 0.55],
  [-0.2, -0.62, 0.4],
] as const;

function glint(c: CanvasRenderingContext2D, size: number) {
  const soft = c.createRadialGradient(0, 0, 0, 0, 0, size * 0.75);
  soft.addColorStop(0, "rgb(255 250 255 / 0.85)");
  soft.addColorStop(0.3, "rgb(255 214 246 / 0.32)");
  soft.addColorStop(1, "rgb(255 190 240 / 0)");
  c.fillStyle = soft;
  c.fillRect(-size, -size, size * 2, size * 2);
  c.fillStyle = "#fff";
  c.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      long = size * (i % 2 ? 1 : 0.7),
      b = a + Math.PI / 4,
      waist = size * 0.09;
    c.lineTo(Math.cos(a) * long, Math.sin(a) * long);
    c.lineTo(Math.cos(b) * waist, Math.sin(b) * waist);
  }
  c.closePath();
  c.fill();
}
export function glitter(
  c: CanvasRenderingContext2D,
  see: See,
  [x, y, z]: Vec,
  reach: number,
) {
  for (const [across, up, size] of GLINTS) {
    const at = see([x + across * reach, y + up * reach, z]);
    c.save();
    c.translate(at.x, at.y);
    c.rotate(0.12);
    glint(c, size * reach * 0.42 * at.unit);
    c.restore();
  }
}
