/**
 * The painted ceilings' timber: the pen, the wood's grain and the faces of
 * beams (geometry.ts holds the eye they are seen from).
 */
import { css, fbm, hex, mix, rng, type Ctx, type RGB } from "../paint-kit";
import { X0, X1 } from "../kit";
import { at, type Point } from "./geometry";

/** The dens' pen as it comes out painted: thin, warm, dark. */
export const PEN = "#2c190e";
export const PEN_W = 1.4;
export const DARK = hex("#24140b"),
  LIGHT = hex("#ffe6b8");

export function shape(c: Ctx, pts: readonly Point[]) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
}
export function inked(c: Ctx, width = PEN_W, alpha = 1) {
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = PEN;
  c.lineWidth = width;
  c.lineJoin = c.lineCap = "round";
  c.stroke();
  c.restore();
}
/** Paint inside a shape only. */
export function inside(c: Ctx, pts: readonly Point[], paint: () => void) {
  c.save();
  shape(c, pts);
  c.clip();
  paint();
  c.restore();
}

/**
 * A face that runs toward us, from z `far` to `near`, between two of its
 * corners (X, h): filled, its grain running to the eye's point, inked.
 */
export function longFace(
  c: Ctx,
  [Xa, ha]: Point,
  [Xb, hb]: Point,
  far: number,
  near: number,
  tone: RGB,
  seed: number,
  grain = 9,
) {
  const pts = [
    at(Xa, ha, far),
    at(Xb, hb, far),
    at(Xb, hb, near),
    at(Xa, ha, near),
  ];
  shape(c, pts);
  c.fillStyle = css(tone);
  c.fill();
  inside(c, pts, () => {
    const r = rng(seed);
    for (let i = 0; i < grain; i++) {
      const u = (i + 0.2 + r() * 0.6) / grain,
        lit = r() < 0.35;
      c.beginPath();
      for (let k = 0; k <= 40; k++) {
        const z = far + ((near - far) * k) / 40;
        const w = u + (fbm(k / 9, i * 3.1, seed, 2) - 0.5) * 0.22;
        const [x, y] = at(Xa + (Xb - Xa) * w, ha + (hb - ha) * w, z);
        if (k) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.strokeStyle = lit ? css(LIGHT, 0.1) : css(DARK, 0.26 + r() * 0.16);
      c.lineWidth = 0.9 + r() * 0.9;
      c.stroke();
    }
  });
  shape(c, pts);
  inked(c);
}

/** Wavy grain along a level board between y0 and y1. */
export function levelGrain(
  c: Ctx,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  seed: number,
  lines: number,
  strength = 1,
) {
  const r = rng(seed);
  for (let i = 0; i < lines; i++) {
    const y = y0 + ((y1 - y0) * (i + 0.3 + r() * 0.5)) / lines,
      from = x0 + r() * (x1 - x0) * 0.35,
      to = x1 - r() * (x1 - x0) * 0.35;
    c.beginPath();
    for (let x = from; x <= to; x += 12)
      c.lineTo(x, y + (fbm(x / 130, i * 2.3, seed, 2) - 0.5) * (y1 - y0) * 0.5);
    c.strokeStyle =
      r() < 0.3
        ? css(LIGHT, 0.09 * strength)
        : css(DARK, (0.2 + r() * 0.16) * strength);
    c.lineWidth = 0.8 + r() * 0.8;
    c.stroke();
  }
}

const WIDTH = X1 - X0;
/** A level face across the whole room, y0 to y1, lit along its lower lip. */
export function levelFace(
  c: Ctx,
  y0: number,
  y1: number,
  tone: RGB,
  seed: number,
  lines: number,
) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, css(mix(tone, DARK, 0.3)));
  g.addColorStop(0.55, css(tone));
  g.addColorStop(1, css(mix(tone, LIGHT, 0.12)));
  c.fillStyle = g;
  c.fillRect(X0, y0, WIDTH, y1 - y0);
  // In lengths, so no line runs the whole room.
  for (let x = X0, i = 0; x < X1; x += 430, i++)
    levelGrain(c, x - 60, x + 500, y0 + 2, y1 - 2, seed + i, lines);
  c.beginPath();
  c.moveTo(X0, y0);
  c.lineTo(X1, y0);
  c.moveTo(X0, y1);
  c.lineTo(X1, y1);
  inked(c);
}
