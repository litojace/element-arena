/**
 * Things the later chapters' stickers hold, wear or float in: sunglasses, a
 * camera's flash, a pond, speed lines, a ball of lightning, a sock. Inked as
 * the marks are (marks.ts).
 */
import { at, inked, inkedLine } from "./marks";

type Ctx = CanvasRenderingContext2D;

/** The Promenade's gold-rimmed sunglasses, `w` wide, their middle at (x, y). */
export const sunglasses = (c: Ctx, x: number, y: number, w: number, rot = 0) =>
  at(c, x, y, rot, () => {
    const r = w * 0.21,
      gap = w * 0.27;
    c.beginPath();
    c.moveTo(-gap, -r * 0.5);
    c.quadraticCurveTo(0, -r * 1.05, gap, -r * 0.5);
    inkedLine(c, "#f2b84a", w * 0.035);
    for (const side of [-1, 1]) {
      c.beginPath();
      c.ellipse(side * gap, 0, r * 1.12, r, side * 0.12, 0, Math.PI * 2);
      inked(c, "#f2b84a", 4);
      c.beginPath();
      c.ellipse(side * gap, 0, r * 0.93, r * 0.81, side * 0.12, 0, Math.PI * 2);
      const lens = c.createLinearGradient(0, -r, 0, r);
      lens.addColorStop(0, "#3a2c52");
      lens.addColorStop(1, "#7a5a86");
      c.fillStyle = lens;
      c.fill();
      c.beginPath();
      c.moveTo(side * gap - r * 0.52, r * 0.1);
      c.lineTo(side * gap - r * 0.02, -r * 0.5);
      c.strokeStyle = "#ffffff";
      c.globalAlpha = 0.85;
      c.lineWidth = r * 0.17;
      c.lineCap = "round";
      c.stroke();
      c.globalAlpha = 1;
    }
  });

/** A four-pointed glint: something shines. */
export const glint = (
  c: Ctx,
  x: number,
  y: number,
  s: number,
  fill = "#fff3a6",
) =>
  at(c, x, y, 0, () => {
    c.beginPath();
    c.moveTo(0, -s);
    for (const [px, py] of [
      [s, 0],
      [0, s],
      [-s, 0],
      [0, -s],
    ])
      c.quadraticCurveTo(0, 0, px, py);
    c.closePath();
    inked(c, fill);
  });

/** A camera's flash going off: a ragged white burst. */
export const flash = (c: Ctx, x: number, y: number, s: number) =>
  at(c, x, y, 0.1, () => {
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        r = i % 2 ? s * 0.52 : i % 4 ? s * 0.84 : s;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    inked(c, "#ffffff");
    c.beginPath();
    c.arc(0, 0, s * 0.3, 0, Math.PI * 2);
    c.fillStyle = "#ffe98a";
    c.fill();
  });

/** A pond's still water, `w` wide, its middle at (x, y); drawn behind. */
export const pond = (c: Ctx, x: number, y: number, w: number) => {
  c.beginPath();
  c.ellipse(x, y, w / 2, w * 0.17, 0, 0, Math.PI * 2);
  inked(c, "#63c3d6");
};

/** The rings the water makes in front of whoever sits in that pond. */
export const ripples = (c: Ctx, x: number, y: number, w: number) => {
  c.strokeStyle = "#d8f6fb";
  c.lineCap = "round";
  for (const [half, dy, width] of [
    [0.36, 0, 6],
    [0.27, w * 0.075, 4],
  ]) {
    c.lineWidth = width;
    c.beginPath();
    c.ellipse(x, y + dy, w * half, w * 0.065, 0, 0.12, Math.PI - 0.12);
    c.stroke();
  }
};

/** Three lines of speed ending at (x, y), running back to the left. */
export const speed = (c: Ctx, x: number, y: number, s: number) => {
  c.beginPath();
  for (const [dy, from, to] of [
    [-0.62, 0.72, 0.1],
    [0, 1, 0],
    [0.62, 0.66, 0.08],
  ]) {
    c.moveTo(x - from * s, y + dy * s);
    c.lineTo(x - to * s, y + dy * s);
  }
  inkedLine(c, "#ffffff", s * 0.16);
};

/** A bolt of lightning round (x, y), `s` tall. */
export const bolt = (c: Ctx, x: number, y: number, s: number, rot = 0) =>
  at(c, x, y, rot, () => {
    c.beginPath();
    for (const [u, v] of [
      [0.12, -0.5],
      [-0.3, 0.08],
      [-0.04, 0.08],
      [-0.14, 0.5],
      [0.3, -0.12],
      [0.04, -0.12],
    ])
      c.lineTo(u * s, v * s);
    c.closePath();
    inked(c, "#ffd84a");
  });

/** A striped sock, its cuff's middle at (x, y), `s` long. */
export const sock = (c: Ctx, x: number, y: number, s: number, rot = 0) =>
  at(c, x, y, rot, () => {
    const shape = () => {
      c.beginPath();
      c.moveTo(-s * 0.19, 0);
      c.lineTo(s * 0.19, 0);
      c.quadraticCurveTo(s * 0.15, s * 0.4, s * 0.24, s * 0.56);
      c.bezierCurveTo(s * 0.5, s * 0.66, s * 0.66, s * 0.7, s * 0.6, s * 0.88);
      c.bezierCurveTo(s * 0.54, s * 1.04, s * 0.14, s, -s * 0.03, s * 0.92);
      c.bezierCurveTo(-s * 0.26, s * 0.82, -s * 0.15, s * 0.4, -s * 0.19, 0);
      c.closePath();
    };
    shape();
    inked(c, "#4f86e8");
    c.save();
    shape();
    c.clip();
    c.fillStyle = "#fff6e0";
    c.fillRect(-s * 0.3, 0, s * 0.6, s * 0.15);
    c.fillRect(-s * 0.3, s * 0.29, s * 0.6, s * 0.1);
    c.beginPath();
    c.arc(s * 0.6, s * 0.86, s * 0.2, 0, Math.PI * 2);
    c.arc(-s * 0.08, s * 0.86, s * 0.17, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });
