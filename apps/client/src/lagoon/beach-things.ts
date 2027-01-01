/**
 * The small things that lie on the lagoon's sand hills (hills.ts), each about
 * the point it stands or lies on, lit from the top left.
 */
import type { Ctx } from "../raid-map-atlas";

const TAU = Math.PI * 2;
export type Pt = [x: number, y: number];
const shade = (c: Ctx, x: number, y: number, rx: number, ry: number) => {
  c.fillStyle = "rgba(92,56,26,0.34)";
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fill();
};
const PEN = "rgba(74,44,26,0.85)";
/** A clump of dune grass rooted at a point; `lean` is where the wind sends it. */
export function grass(c: Ctx, [x, y]: Pt, size: number, lean: number) {
  shade(c, x + 4 * size, y + 1.5, 12 * size, 3.6 * size);
  const blades = [
    [-6, -13, -7],
    [-4, -20, -5],
    [-2, -25, -1],
    [0, -28, 2],
    [2, -24, 5],
    [4, -19, 8],
    [5, -12, 10],
    [-1, -17, -3],
    [3, -15, 3],
  ];
  for (const [root, up, out] of blades) {
    const bx = x + root * size,
      tx = bx + (out + lean * -up * 0.3) * size,
      ty = y + up * size,
      mx = bx + out * 0.2 * size,
      my = y + up * 0.62 * size;
    c.beginPath();
    c.moveTo(bx - 1.5 * size, y);
    c.quadraticCurveTo(mx - 1, my, tx, ty);
    c.quadraticCurveTo(mx + 1.6 * size, my, bx + 1.6 * size, y);
    c.closePath();
    const g = c.createLinearGradient(bx, y, tx, ty);
    g.addColorStop(0, "#3c6b3c");
    g.addColorStop(0.55, "#6fa85a");
    g.addColorStop(1, "#cfe296");
    c.fillStyle = g;
    c.strokeStyle = "rgba(34,62,36,0.55)";
    c.lineWidth = 0.9;
    c.stroke();
    c.fill();
  }
}
export function scallop(
  c: Ctx,
  [x, y]: Pt,
  size: number,
  turn: number,
  tint: string,
) {
  shade(c, x + 1.6, y + 2.4, 8 * size, 5 * size);
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(size, size);
  c.beginPath();
  c.moveTo(0, 5);
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + 0.4 + (i / 8) * (Math.PI - 0.8),
      r = i % 2 ? 9.2 : 8.4;
    c.lineTo(Math.cos(a) * r, 4 + Math.sin(a) * r);
  }
  c.closePath();
  const g = c.createRadialGradient(-2, -3, 0, 0, 0, 10);
  g.addColorStop(0, "#fff6ef");
  g.addColorStop(1, tint);
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = PEN;
  c.lineWidth = 1;
  c.stroke();
  c.lineWidth = 0.6;
  c.globalAlpha = 0.5;
  for (const i of [2, 4, 6]) {
    const a = Math.PI + 0.4 + (i / 8) * (Math.PI - 0.8);
    c.beginPath();
    c.moveTo(0, 4);
    c.lineTo(Math.cos(a) * 7.4, 4 + Math.sin(a) * 7.4);
    c.stroke();
  }
  c.restore();
}
export function starfish(c: Ctx, [x, y]: Pt, size: number, turn: number) {
  shade(c, x + 1.5, y + 2, 7.5 * size, 5.5 * size);
  c.save();
  c.translate(x, y);
  c.scale(size, size * 0.85);
  c.rotate(turn);
  c.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU,
      [tx, ty] = [Math.cos(a) * 9, Math.sin(a) * 9],
      b = a + TAU / 10;
    if (i) c.quadraticCurveTo(tx, ty, tx, ty);
    else c.moveTo(tx, ty);
    c.quadraticCurveTo(
      Math.cos(b) * 2.2,
      Math.sin(b) * 2.2,
      Math.cos(a + TAU / 5) * 9,
      Math.sin(a + TAU / 5) * 9,
    );
  }
  c.closePath();
  const g = c.createRadialGradient(-2, -2, 0, 0, 0, 10);
  g.addColorStop(0, "#ffc08a");
  g.addColorStop(1, "#e06a45");
  c.lineJoin = "round";
  c.strokeStyle = PEN;
  c.lineWidth = 3.4;
  c.stroke();
  c.strokeStyle = "#e57a50";
  c.lineWidth = 1.6;
  c.stroke();
  c.fillStyle = g;
  c.fill();
  c.restore();
}
/** A bleached branch: round wood, lit along its top, with a broken twig. */
export function driftwood(c: Ctx, [x, y]: Pt, size: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.rotate(turn);
  shade(c, 2, 5, 24, 4);
  const log = () => {
    c.beginPath();
    c.moveTo(-22, 1);
    c.quadraticCurveTo(-8, -5, 6, -2);
    c.quadraticCurveTo(16, 0, 23, -5);
    c.lineTo(24, 0);
    c.quadraticCurveTo(14, 6, 2, 4);
    c.quadraticCurveTo(-10, 2, -21, 6);
    c.closePath();
  };
  c.lineCap = "round";
  for (const [wide, color] of [
    [5, "#54382a"],
    [3, "#b39a80"],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(4, -1);
    c.lineTo(11, -11);
    c.stroke();
  }
  log();
  const g = c.createLinearGradient(0, -5, 0, 6);
  g.addColorStop(0, "#dccab0");
  g.addColorStop(0.5, "#b39a80");
  g.addColorStop(1, "#7c6350");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = PEN;
  c.lineWidth = 1.1;
  c.stroke();
  c.strokeStyle = "rgba(84,56,42,0.5)";
  c.lineWidth = 0.8;
  for (const dy of [0, 2]) {
    c.beginPath();
    c.moveTo(-17, 2 + dy);
    c.quadraticCurveTo(-4, -2 + dy, 12, 0.5 + dy);
    c.stroke();
  }
  c.restore();
}
/** What a child's bucket left: a little tower, and the ring of one that fell. */
export function bucketPrint(c: Ctx, [x, y]: Pt, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.strokeStyle = "rgba(122,80,40,0.55)";
  c.lineWidth = 1.6;
  c.beginPath();
  c.ellipse(-22, 4, 8.5, 5.5, 0, 0, TAU);
  c.stroke();
  c.fillStyle = "rgba(122,80,40,0.2)";
  c.fill();
  shade(c, 6, 1, 13, 5);
  const g = c.createLinearGradient(-9, 0, 9, 0);
  g.addColorStop(0, "#f6dfae");
  g.addColorStop(0.55, "#dcb878");
  g.addColorStop(1, "#a87b48");
  c.beginPath();
  c.moveTo(-9, 0);
  c.quadraticCurveTo(0, 5.5, 9, 0);
  c.lineTo(7.2, -13);
  c.quadraticCurveTo(0, -8.5, -7.2, -13);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = PEN;
  c.lineWidth = 1.1;
  c.stroke();
  c.beginPath();
  c.ellipse(0, -13, 7.2, 3.9, 0, 0, TAU);
  c.fillStyle = "#fbeac2";
  c.fill();
  c.stroke();
  c.restore();
}
export function pebbles(c: Ctx, [x, y]: Pt) {
  for (const [dx, dy, r] of [
    [0, 0, 3.4],
    [6, 2.5, 2.3],
    [-5, 3, 1.9],
  ]) {
    shade(c, x + dx + 1, y + dy + 1.4, r * 1.1, r * 0.75);
    c.beginPath();
    c.ellipse(x + dx, y + dy, r, r * 0.75, 0, 0, TAU);
    const g = c.createRadialGradient(
      x + dx - r * 0.4,
      y + dy - r * 0.4,
      0,
      x + dx,
      y + dy,
      r * 1.2,
    );
    g.addColorStop(0, "#efe8da");
    g.addColorStop(1, "#8c8172");
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = "rgba(74,44,26,0.55)";
    c.lineWidth = 0.7;
    c.stroke();
  }
}
