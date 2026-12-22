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
/** A brass hook screwed into the wall: it, not a string, bears the weight. */
export function wallHook(c: Ctx, x: number, y: number, metal: string) {
  softShadow(c, x + 3, y - 4, 9, 9, 0.4);
  const plate = new Path2D();
  plate.arc(x, y - 7, 5.4, 0, 7);
  inked(c, plate, sunlit(c, metal, [x - 5, y - 13, x + 6, y]), 1.2);
  const hook = `M${x} ${y - 6}V${y}Q${x} ${y + 4} ${x + 4} ${y + 3}Q${x + 7} ${y + 1} ${x + 6} ${y - 3}`;
  strokes(c, null, hook, PEN, 4.4);
  strokes(c, null, hook, metal, 2.6);
}
/** A twisted cord, looped over its hook at `top`. */
export function cord(
  c: Ctx,
  x: number,
  top: number,
  bottom: number,
  col: string,
  width = 3,
) {
  const line = `M${x} ${top + 2}V${bottom}`;
  strokes(c, null, line, PEN, width + 1.8);
  strokes(c, null, line, col, width);
  let twist = "";
  for (let y = top + 6; y < bottom - 1; y += 4.4)
    twist += `M${x - width * 0.42} ${y + 1.4}L${x + width * 0.42} ${y - 1.4}`;
  strokes(c, null, twist, lit(col, -0.45), 0.9);
}
/** A chain down from its hook: nothing over a flame may burn. */
export function chain(c: Ctx, top: number, bottom: number, metal: string) {
  const links = Math.max(2, Math.round((bottom - top) / 6.4)),
    step = (bottom - top) / links;
  for (let i = 0; i < links; i++) {
    const link = new Path2D();
    // seen flat, then edge on
    link.ellipse(
      0,
      top + step * (i + 0.5),
      i % 2 ? 0.7 : 2.5,
      step * 0.66,
      0,
      0,
      7,
    );
    c.strokeStyle = PEN;
    c.lineWidth = 3;
    c.stroke(link);
    c.strokeStyle = metal;
    c.lineWidth = 1.5;
    c.stroke(link);
  }
}
/** Lets a piece of the room drawn again run into the room's own, unseen. */
export function meltLeft(
  c: Ctx,
  [x0, y0, x1, y1]: readonly [number, number, number, number],
) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, "#000");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = g;
  c.fillRect(x0 - 3, y0, x1 - x0 + 3, y1 - y0);
  c.restore();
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
