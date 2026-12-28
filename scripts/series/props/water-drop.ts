/**
 * A drop of water up close: a lens. What is behind it stands in it upside
 * down and bent round its edge; its rim is dark, and the light that goes
 * through gathers at the side away from the sun.
 */
import { newCanvas, type Picture } from "../engine/paint";

/** The place behind it, once, bent as a round drop bends it. */
export type Lens = HTMLCanvasElement;
const SIZE = 420;

/** `at` is the middle of what it holds, `reach` how much round that. */
export function bendInto(
  view: Picture,
  at: { x: number; y: number; reach: number },
): Lens {
  const dense = view.canvas.width / view.w;
  const from = view.canvas
    .getContext("2d")!
    .getImageData(0, 0, view.canvas.width, view.canvas.height);
  const { canvas, c } = newCanvas(SIZE, SIZE);
  const to = c.createImageData(SIZE, SIZE);
  const pixel = (v: number, most: number) =>
    Math.min(most - 1, Math.max(0, Math.round(v)));
  for (let j = 0; j < SIZE; j++)
    for (let i = 0; i < SIZE; i++) {
      const u = (i / (SIZE - 1)) * 2 - 1,
        v = (j / (SIZE - 1)) * 2 - 1,
        off = Math.min(1, Math.hypot(u, v));
      const bends = at.reach * (0.62 + 0.5 * off ** 3);
      const x = pixel((at.x - u * bends - view.x) * dense, from.width),
        y = pixel((at.y - v * bends - view.y) * dense, from.height);
      const source = (y * from.width + x) * 4,
        target = (j * SIZE + i) * 4;
      to.data.set(from.data.subarray(source, source + 4), target);
    }
  c.putImageData(to, 0, 0);
  return canvas;
}

/** How a drop sits: the middle of its round part, how wide and tall that is,
 *  and what it still hangs from. */
export interface DropShape {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** The spot its neck goes up to, while it has one. */
  neck?: { x: number; y: number; wide: number };
}
export function dropPath({ x, y, rx, ry, neck }: DropShape): Path2D {
  const path = new Path2D();
  if (!neck) {
    path.ellipse(x, y, rx, ry, 0, 0, 7);
    return path;
  }
  const half = neck.wide / 2,
    waist = neck.y + (y - neck.y) * 0.36;
  path.moveTo(neck.x - half, neck.y);
  path.bezierCurveTo(neck.x - half, waist, x - rx, waist, x - rx, y);
  path.bezierCurveTo(x - rx, y + ry * 1.33, x + rx, y + ry * 1.33, x + rx, y);
  path.bezierCurveTo(
    x + rx,
    waist,
    neck.x + half,
    waist,
    neck.x + half,
    neck.y,
  );
  path.closePath();
  return path;
}

export function drawDrop(
  c: CanvasRenderingContext2D,
  lens: Lens,
  shape: DropShape,
) {
  const { x, y, rx, ry, neck } = shape;
  const path = dropPath(shape),
    top = neck ? neck.y : y - ry;
  c.save();
  c.clip(path);
  // (A little over its edge: the picture's own rim stays outside.)
  c.drawImage(lens, x - rx * 1.03, top - 2, rx * 2.06, y + ry - top + 4);
  // Darkest where it turns away from us, above.
  const depth = c.createRadialGradient(
    x + rx * 0.1,
    y + ry * 0.24,
    rx * 0.45,
    x,
    y,
    rx * 1.12,
  );
  depth.addColorStop(0, "rgba(24,38,30,0)");
  depth.addColorStop(0.72, "rgba(24,38,30,.12)");
  depth.addColorStop(1, "rgba(18,30,26,.66)");
  c.fillStyle = depth;
  c.fillRect(x - rx * 1.1, top - 4, rx * 2.2, y + ry - top + 8);
  // The sun comes in on the left, and gathers low on the right.
  const gathers = c.createRadialGradient(
    ...([x + rx * 0.5, y + ry * 0.58, 0] as const),
    ...([x + rx * 0.5, y + ry * 0.58, rx * 0.6] as const),
  );
  gathers.addColorStop(0, "rgba(255,247,214,.85)");
  gathers.addColorStop(1, "rgba(255,240,196,0)");
  c.fillStyle = gathers;
  c.fillRect(x - rx, y - ry, rx * 2, ry * 2.1);
  c.restore();
  c.lineWidth = Math.max(1, rx * 0.035);
  c.strokeStyle = "rgba(34,46,34,.72)";
  c.stroke(path);
  c.fillStyle = "rgba(255,255,255,.95)";
  c.beginPath();
  c.ellipse(x - rx * 0.42, y - ry * 0.34, rx * 0.13, ry * 0.24, 0.5, 0, 7);
  c.fill();
  c.beginPath();
  c.arc(x - rx * 0.6, y + ry * 0.02, rx * 0.055, 0, 7);
  c.fill();
}
