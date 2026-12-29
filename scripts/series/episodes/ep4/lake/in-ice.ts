/** What is frozen into the ice: long white cracks, each a pane that goes down
 *  into it, and stacks of bubbles. The pen is in units. */
import {
  hash01,
  rng,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Part } from "./ground";
import { shoreAt } from "./map";

type Pen = CanvasRenderingContext2D;
type Pt = readonly [number, number];
/** The lake in squares of so many units: each has its own cracks. */
const SQUARE = 2.6;

function crackFrom(start: Pt, heading: number, long: number, seed: number) {
  const r = rng(seed),
    line: Pt[] = [start];
  let [x, y] = start,
    way = heading;
  for (let gone = 0; gone < long;) {
    const step = 0.08 + r() * 0.2;
    way += (r() - 0.5) * 0.62;
    x += Math.cos(way) * step;
    y += Math.sin(way) * step;
    gone += step;
    line.push([x, y]);
  }
  return line;
}
const trace = (c: Pen, line: readonly Pt[]) => {
  c.beginPath();
  line.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
};
function drawCrack(c: Pen, line: readonly Pt[], thick: number, k: number) {
  // The pane under it, seen at a slant: a pale veil on its far side.
  const deep = 0.05 + thick * 5;
  c.beginPath();
  line.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  [...line]
    .reverse()
    .forEach(([x, y], i) =>
      c.lineTo(x + deep * 0.35, y - deep * (0.5 + 0.5 * hash01(i, 3))),
    );
  c.closePath();
  c.fillStyle = `rgba(190,226,240,${0.17 * k})`;
  c.fill();
  c.lineJoin = "round";
  c.lineCap = "round";
  c.strokeStyle = `rgba(10,34,58,${0.35 * k})`;
  c.lineWidth = thick * 1.2;
  c.save();
  c.translate(0, thick * 0.9);
  trace(c, line);
  c.stroke();
  c.restore();
  c.strokeStyle = `rgba(240,250,255,${0.85 * k})`;
  c.lineWidth = thick;
  trace(c, line);
  c.stroke();
}
function cracksIn(c: Pen, col: number, row: number) {
  const own = Math.floor(hash01(col, row) * 1e6),
    r = rng(own);
  const count = r() < 0.75 ? 1 : 2;
  for (let n = 0; n < count; n++) {
    const from: Pt = [(col + r()) * SQUARE, (row + r()) * SQUARE],
      heading = r() * 7,
      long = 1.4 + r() * 2.8,
      line = crackFrom(from, heading, long, own + n);
    if (line.some(([x, y]) => x < shoreAt(y) + 0.12)) continue;
    drawCrack(c, line, 0.009 + r() * 0.007, 1);
    for (let b = 0; b < 3; b++) {
      const at = Math.floor(r() * (line.length - 1)),
        side = r() < 0.5 ? -1 : 1;
      drawCrack(
        c,
        crackFrom(
          line[at],
          heading + side * (0.6 + r() * 0.6),
          0.3 + r() * 0.8,
          own + 31 * b + n,
        ),
        0.006,
        0.75,
      );
    }
  }
}
/** Gas that froze on its way up: flat, pale disks over one another. */
function bubblesIn(c: Pen, col: number, row: number) {
  const r = rng(Math.floor(hash01(col, row + 500) * 1e6));
  if (r() < 0.35) return;
  const mx = (col + r()) * SQUARE,
    my = (row + r()) * SQUARE;
  for (let i = 0; i < 16; i++) {
    const x = mx + (r() - 0.5) * 1.1,
      y = my + (r() - 0.5) * 0.9,
      size = 0.008 + r() ** 2.4 * 0.042;
    if (x < shoreAt(y) + 0.1) continue;
    for (let k = 2; k >= 0; k--) {
      const s = size * (1 - k * 0.2),
        down = k * size * 1.1;
      c.fillStyle = `rgba(214,238,248,${0.16 + 0.12 * (2 - k)})`;
      c.beginPath();
      c.ellipse(x, y - down, s, s * 0.9, 0, 0, 7);
      c.fill();
    }
    c.strokeStyle = "rgba(244,252,255,.6)";
    c.lineWidth = Math.max(0.0022, size * 0.12);
    c.beginPath();
    c.ellipse(x, y, size, size * 0.9, 0, 3, 5.4);
    c.stroke();
  }
}
export function drawInIce(c: Pen, { across, deep }: Part) {
  const from = (v: number) => Math.floor(v / SQUARE) - 1,
    to = (v: number) => Math.ceil(v / SQUARE) + 1;
  for (let row = from(deep[0]); row <= to(deep[1]); row++)
    for (let col = from(across[0]); col <= to(across[1]); col++) {
      bubblesIn(c, col, row);
      cracksIn(c, col, row);
    }
}
