/**
 * The Vale's brushes (docs/story-scenery.md): the dens' painted look
 * (lobby-dens/paint-kit.ts, scenery.ts: noise texture, soft light and cast
 * shade, cotton clouds) with the dens' pen, at the comic's picture size.
 * Build-time only: scripts/story-paint runs the painters, the game loads
 * their pictures.
 *
 * Light: a low morning sun in the west, behind "you" on the left (03-chapter-1.md,
 * panel 1), so every lit face looks left and every shadow falls east.
 */
import { INK_LINE } from "../../../../lobby-dens/kit";
import {
  blob,
  clamp01,
  css,
  fbm,
  hash01,
  hex,
  mix,
  rng,
  shadowLayer,
  texture,
  valueNoise,
  type Ctx,
  type RGB,
} from "../../../../lobby-dens/paint-kit";
import { FRAME } from "../vale-frame";

export {
  blob,
  clamp01,
  css,
  fbm,
  hash01,
  hex,
  mix,
  rng,
  shadowLayer,
  texture,
  valueNoise,
  type Ctx,
  type RGB,
};

/** Picture pixels per den drawing unit: a den is 720 units tall. */
export const UNIT = FRAME.h / 720;
/**
 * The drawn width of an ink line named `w` wide in den units (outlines
 * 2–5): the dens' pen, INK_LINE of it (owner, 5 Dec), at this picture's
 * scale. Every line a painter strokes takes its width from here
 * (tests/unit/story-scenery.test.ts).
 */
export const pen = (w: number) => w * INK_LINE * UNIT;
/** The painted look's line: a warm, dark brown, never pure black. */
export const INK_WARM: RGB = [52, 32, 20];
export const inkCss = (a = 0.85) => css(INK_WARM, a);

/** Shade cast on the ground, warm and see-through (one blur, never stacked). */
export const castShade = (c: Ctx, draw: (s: Ctx) => void, blur = 6 * UNIT) =>
  shadowLayer(c, draw, 0.42, blur, "60,34,18");

/** A colour nudged lighter (k > 0, toward the morning's warm light) or darker. */
export const tone = (col: RGB, k: number): RGB =>
  k >= 0
    ? mix(col, [255, 240, 208], clamp01(k))
    : mix(col, [48, 26, 16], clamp01(-k));

/** Air between the eye and something far: `col` paled toward the haze. */
export const hazed = (col: RGB, k: number, haze: RGB) =>
  mix(col, haze, clamp01(k));

/** A closed path through `pts`. */
export function trace(c: Ctx, pts: readonly (readonly [number, number])[]) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
}

/** Stroke the current path with the pen, `w` den units wide. */
export function ink(c: Ctx, w = 2.5, a = 0.85) {
  c.lineWidth = pen(w);
  c.strokeStyle = inkCss(a);
  c.lineJoin = "round";
  c.lineCap = "round";
  c.stroke();
}

/**
 * Inside the current path only (it is kept as the clip): a noise texture
 * over its box, `col(n, x, y)` from fbm noise at `scale` px, `cell` px a
 * texel.
 */
export function grain(
  c: Ctx,
  box: { x: number; y: number; w: number; h: number },
  cell: number,
  colour: (x: number, y: number) => RGB | [number, number, number, number],
) {
  c.save();
  c.clip();
  texture(c, box.x, box.y, box.w, box.h, cell, colour);
  c.restore();
}

/** A see-through overlay of `col` from `a0` at y0 to `a1` at y1, over a rect. */
export function veil(
  c: Ctx,
  x: number,
  w: number,
  y0: number,
  y1: number,
  col: RGB,
  a0: number,
  a1: number,
) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, css(col, a0));
  g.addColorStop(1, css(col, a1));
  c.fillStyle = g;
  c.fillRect(x, y0, w, y1 - y0);
}

/** A soft round glow (a sun's bloom, a crystal's light). */
export const bloom = (
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  col: RGB,
  a: number,
) => blob(c, x, y, rx, ry, col, a);
