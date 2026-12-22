/**
 * What the furniture painters share (docs/den-keepers.md, "What they sit
 * on"): the dens' pen and light, wood, cloth, cord and the soft shadow under
 * a thing. Everything is drawn in the den's own units round the point the
 * Keeper's feet are on (0, 0). Never loaded by the game.
 */
import {
  css,
  hex,
  mix,
  rng,
  type Ctx,
  type RGB,
} from "../../../lobby-dens/paint-kit";

export const PEN = "rgba(46,27,20,.8)";
export const PEN_W = 1.45;
const SUN: RGB = [255, 248, 226],
  DUSK: RGB = [38, 18, 24];

/** `col` nearer the sun (k > 0) or in the shade (k < 0). */
export const lit = (col: string, k: number) =>
  css(mix(hex(col), k > 0 ? SUN : DUSK, Math.abs(k)));

type Fill = string | CanvasGradient;
export function inked(c: Ctx, path: Path2D, fill: Fill, width = PEN_W) {
  c.fillStyle = fill;
  c.fill(path);
  c.strokeStyle = PEN;
  c.lineWidth = width;
  c.lineJoin = c.lineCap = "round";
  c.stroke(path);
}
/** Lit from the upper left, shaded to the lower right. */
export function sunlit(
  c: Ctx,
  col: string,
  [x0, y0, x1, y1]: readonly [number, number, number, number],
) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, lit(col, 0.32));
  g.addColorStop(0.4, col);
  g.addColorStop(1, lit(col, -0.34));
  return g;
}
/** A soft shadow: under a thing, or behind it on a wall. */
export function softShadow(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  dark = 0.42,
) {
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
  g.addColorStop(0, `rgba(20,10,16,${dark})`);
  g.addColorStop(0.6, `rgba(20,10,16,${dark * 0.55})`);
  g.addColorStop(1, "rgba(20,10,16,0)");
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, rx, 0, 7);
  c.fill();
  c.restore();
}
/** Strokes inside a shape: grain, weave, seams. */
export function strokes(
  c: Ctx,
  inside: Path2D | null,
  d: string,
  col: string,
  width: number,
) {
  c.save();
  if (inside) c.clip(inside);
  c.strokeStyle = col;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = "round";
  c.stroke(new Path2D(d));
  c.restore();
}
/** Wood grain along x inside a shape. */
export function grain(
  c: Ctx,
  inside: Path2D,
  [x0, y0, x1, y1]: readonly [number, number, number, number],
  seed: number,
) {
  const r = rng(seed);
  let d = "";
  for (let y = y0 + 2; y < y1; y += 2.6 + r() * 1.6) {
    let x = x0 + r() * 12;
    while (x < x1) {
      const w = 12 + r() * 26;
      d += `M${x} ${y}q${w / 2} ${r() * 2.4 - 1.2} ${w} 0`;
      x += w + 6 + r() * 10;
    }
  }
  strokes(c, inside, d, "rgba(50,24,10,.3)", 0.9);
}
/** A twisted cord hanging straight down, tied round the string on top. */
export function cord(
  c: Ctx,
  x: number,
  top: number,
  bottom: number,
  col: string,
  width = 3,
) {
  c.lineCap = "round";
  const line = (w: number, s: string) => {
    c.strokeStyle = s;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x, top);
    c.lineTo(x, bottom);
    c.stroke();
  };
  line(width + 1.8, PEN);
  line(width, col);
  let twist = "";
  for (let y = top + 3; y < bottom - 1; y += 4.4)
    twist += `M${x - width * 0.42} ${y + 1.4}L${x + width * 0.42} ${y - 1.4}`;
  strokes(c, null, twist, lit(col, -0.45), 0.9);
  // the knot round the string
  const knot = new Path2D();
  knot.ellipse(x, top, width * 1.35, width * 1.7, 0, 0, 7);
  inked(c, knot, lit(col, 0.12), 1.5);
}
/** A lantern's wire handle, its flame inside, up to a brass ring. */
export function handle(c: Ctx, wire: string) {
  const arch = "M-12 -76C-15 -92 -6 -99 0 -99C6 -99 15 -92 12 -76";
  strokes(c, null, arch, PEN, 3.2);
  strokes(c, null, arch, wire, 1.6);
  ring(c, 0, -102, wire, 3.6);
}
/** A small ring at the end of a cord, that holds what hangs. */
export function ring(c: Ctx, x: number, y: number, col: string, r = 4.6) {
  for (const [w, s] of [
    [3.8, PEN],
    [2.3, col],
  ] as const) {
    c.strokeStyle = s;
    c.lineWidth = w;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.stroke();
  }
}
