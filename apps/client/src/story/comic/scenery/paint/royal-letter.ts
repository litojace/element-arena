/**
 * What Tidelotl sends: its bubbles and its seal, one drawing for every
 * chapter that shows them (the well's bubble with a scroll in it, Captain
 * Barnacle's, a rolled order in someone's hand).
 */
import { css, ink, pen, trace, type Ctx, type RGB } from "./brush";

/** Its water, as its wax and its wells have it. */
export const SEA = {
  deep: [22, 92, 116] as RGB,
  mid: [48, 150, 162] as RGB,
  lit: [142, 220, 208] as RGB,
  foam: [240, 252, 246] as RGB,
};

/** A bubble's middle and how far it reaches across and up. */
export interface Film {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

const outline = (c: Ctx, { x, y, rx, ry }: Film, k = 1) => {
  c.beginPath();
  c.ellipse(x, y, rx * k, ry * k, 0, 0, Math.PI * 2);
};

/** A bubble's clear film: behind what floats in it. */
export function bubbleFilm(c: Ctx, o: Film) {
  const { x, y, rx } = o;
  outline(c, o);
  const g = c.createRadialGradient(x - 60, y - 70, 60, x, y, rx);
  g.addColorStop(0, "rgba(255,255,255,.10)");
  g.addColorStop(0.72, "rgba(176,236,236,.26)");
  g.addColorStop(0.93, "rgba(214,190,246,.46)");
  g.addColorStop(1, "rgba(255,246,214,.75)");
  c.fillStyle = g;
  c.fill();
}

/** Its edge and its shine: over what floats in it. */
export function bubbleShine(c: Ctx, o: Film) {
  const { x, y, rx, ry } = o;
  outline(c, o);
  c.lineWidth = pen(3.4);
  c.strokeStyle = css([72, 118, 142], 0.85);
  c.stroke();
  outline(c, o, 0.965);
  c.lineWidth = pen(5);
  c.strokeStyle = "rgba(255,255,255,.4)";
  c.stroke();
  c.lineCap = "round";
  c.beginPath();
  c.ellipse(x, y, rx * 0.87, ry * 0.87, 0, Math.PI * 1.12, Math.PI * 1.36);
  c.lineWidth = pen(25.3);
  c.strokeStyle = "rgba(255,255,255,.82)";
  c.stroke();
  c.beginPath();
  c.ellipse(x, y, rx * 0.87, ry * 0.87, 0, Math.PI * 1.41, Math.PI * 1.44);
  c.stroke();
  c.beginPath();
  c.ellipse(x, y, rx * 0.89, ry * 0.89, 0, Math.PI * 0.2, Math.PI * 0.36);
  c.lineWidth = pen(12);
  c.strokeStyle = "rgba(255,255,255,.5)";
  c.stroke();
}

/** The seal: teal wax, a little crown of coral pressed in it. */
export function royalSeal(c: Ctx, x: number, sy: number) {
  c.beginPath();
  for (let k = 0; k <= 40; k++) {
    const a = (k / 40) * Math.PI * 2;
    const rr = 45 + Math.sin(a * 7) * 3.4 + Math.sin(a * 3 + 1) * 2;
    c.lineTo(x + Math.cos(a) * rr, sy + Math.sin(a) * rr);
  }
  c.closePath();
  const wax = c.createRadialGradient(x - 14, sy - 16, 4, x, sy, 48);
  wax.addColorStop(0, css(SEA.lit));
  wax.addColorStop(0.5, css(SEA.mid));
  wax.addColorStop(1, css(SEA.deep));
  c.fillStyle = wax;
  c.fill();
  ink(c, 2.8, 0.85);
  trace(c, [
    [x - 24, sy + 15],
    [x - 27, sy - 13],
    [x - 12, sy + 1],
    [x, sy - 21],
    [x + 12, sy + 1],
    [x + 27, sy - 13],
    [x + 24, sy + 15],
  ]);
  c.fillStyle = css([255, 206, 178]);
  c.fill();
  ink(c, 2.2, 0.85);
}
