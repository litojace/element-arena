/**
 * One dry blanket over four laps: patches in warm colors, its upper edge
 * hanging from one body to the next. A thing on the roof, before those under
 * it. In cm, its middle at the foot of the picture's middle one.
 */
import { newCanvas } from "../../../engine/paint";
import type { Place } from "../../ep2/kitchen/lens";
import { upright, type Thing } from "../roof/placed-art";

const DENSE = 7;
const INK = "#4a2c10";
const PATCHES = [
  ...["#d9584f", "#f0b04a", "#4c8f94", "#e8d3a8"],
  ...["#8a5a9a", "#e07f4f", "#5b9a6b"],
] as const;
const PATCH = 21;
/** Below the ground line it lies toward us. */
const LIES = 13;

export interface Blanket {
  /** Its upper edge, left to right: across and up. Higher over a body,
   *  lower between two. */
  edge: readonly (readonly [number, number])[];
}
/** A line through all of them without a corner. */
function through(points: Blanket["edge"]) {
  const line = new Path2D(),
    [[x0, up0]] = points;
  line.moveTo(x0, -up0);
  for (let i = 1; i < points.length; i++) {
    const [ax, aUp] = points[i - 1],
      [bx, bUp] = points[i],
      half = (bx - ax) / 2;
    line.bezierCurveTo(ax + half, -aUp, bx - half, -bUp, bx, -bUp);
  }
  return line;
}
export function blanket(at: Place, { edge }: Blanket, layer = 0): Thing {
  const left = edge[0][0],
    right = edge.at(-1)![0],
    high = Math.max(...edge.map(([, up]) => up)),
    room = 5,
    w = right - left + 2 * room,
    h = high + LIES + 2 * room,
    { canvas, c } = newCanvas(w * DENSE, h * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(room - left, room + high);
  c.lineCap = c.lineJoin = "round";
  const top = through(edge),
    shape = new Path2D(top);
  shape.quadraticCurveTo(right + 3, -4, right - 2, LIES - 3);
  const waves = Math.round((right - left) / 24),
    step = (right - left - 4) / waves;
  for (let i = 0; i < waves; i++) {
    const x = right - 2 - i * step;
    shape.quadraticCurveTo(
      x - step / 2,
      LIES + (i % 2 ? 3 : -5),
      x - step,
      LIES - 3,
    );
  }
  shape.closePath();
  c.save();
  c.clip(shape);
  for (let i = Math.floor(left / PATCH); i * PATCH < right; i++)
    for (let row = -5; row < 2; row++) {
      const x = i * PATCH,
        y = row * PATCH + 5;
      c.fillStyle = PATCHES[(((i * 3 + row * 5) % 7) + 7) % 7];
      c.fillRect(x - 0.2, y - 0.2, PATCH + 0.4, PATCH + 0.4);
      // Its stitches, a light thread inside every patch.
      c.strokeStyle = "rgba(255, 246, 224, .6)";
      c.lineWidth = 0.7;
      c.setLineDash([2.4, 2]);
      c.strokeRect(x + 1.8, y + 1.8, PATCH - 3.6, PATCH - 3.6);
      c.setLineDash([]);
    }
  // Folds run down from between two bodies; each knee lifts it into light.
  edge.forEach(([x, up], i) => {
    if (!i || i === edge.length - 1) return;
    const low = up < (edge[i - 1][1] + edge[i + 1][1]) / 2;
    c.strokeStyle = low ? "rgba(48, 20, 44, .26)" : "rgba(255, 240, 210, .2)";
    c.lineWidth = low ? 9 : 15;
    c.beginPath();
    c.moveTo(x, -up);
    c.quadraticCurveTo(x + 3, -up / 2, x - 2, LIES);
    c.stroke();
    if (!low) return;
    c.strokeStyle = "rgba(48, 20, 44, .5)";
    c.lineWidth = 1.5;
    c.stroke();
  });
  const g = c.createLinearGradient(0, -high, 0, LIES);
  g.addColorStop(0, "rgba(255, 240, 210, .12)");
  g.addColorStop(1, "rgba(40, 16, 50, .42)");
  c.fillStyle = g;
  c.fillRect(left - 4, -high - 4, w, h);
  // The hem, turned over.
  c.strokeStyle = "#f4e3bd";
  c.lineWidth = 6.4;
  c.stroke(top);
  c.strokeStyle = "rgba(120, 72, 30, .5)";
  c.lineWidth = 0.9;
  c.translate(0, 3.4);
  c.stroke(top);
  c.restore();
  c.strokeStyle = INK;
  c.lineWidth = 1.7;
  c.stroke(shape);
  return (lens) => [
    upright(
      lens,
      { canvas, x: left - room, y: -high - room, w, h },
      { at, layer },
    ),
  ];
}
