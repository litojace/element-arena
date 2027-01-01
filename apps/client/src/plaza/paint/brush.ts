/**
 * The painted Plaza's brushes, which the story comic's Plaza is still painted
 * with (story/comic/scenery/paint/plaza-*.ts): the dens' painted look
 * (lobby-dens/paint-kit.ts: noise texture, soft light and cast shade) and
 * the Vale's (story/comic/scenery/paint/brush.ts), at the Plaza's size.
 * Build-time only. The Plaza itself is modeled (docs/modeled-plaza.md).
 *
 * Light: from the top left, as the Plaza has always been lit (gfx.ts):
 * every lit face looks up and left, every shadow falls down and right.
 */
import { INK_LINE } from "../../lobby-dens/kit";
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
} from "../../lobby-dens/paint-kit";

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

/** A colour with alpha, as texture() takes it. */
export type RGBA = [number, number, number, number];

/**
 * The drawn width of an ink line named `w` wide in den units (outlines
 * 2–5): the dens' pen, INK_LINE of it (owner, 5 Dec). The Plaza is drawn
 * one unit a world px, so a den unit is a Plaza px.
 */
export const pen = (w: number) => w * INK_LINE;
/** The painted look's line: a warm, dark brown, never pure black. */
export const INK_WARM: RGB = [52, 32, 20];
export const inkCss = (a = 0.85) => css(INK_WARM, a);

/** The Plaza's sun, warm, and the shade it leaves, cool and earthy. */
export const SUN: RGB = [255, 244, 214];
export const SHADE: RGB = [34, 40, 26];

/** A colour nudged lighter (k > 0, toward the sun's warm light) or darker. */
export const tone = (col: RGB, k: number): RGB =>
  k >= 0 ? mix(col, SUN, clamp01(k)) : mix(col, SHADE, clamp01(-k));

/** Shade cast on the ground, warm and see-through (one blur, never stacked). */
export const castShade = (
  c: Ctx,
  draw: (s: Ctx) => void,
  blur = 6,
  alpha = 0.34,
) => shadowLayer(c, draw, alpha, blur, "30,38,18");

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
 * over its box, `colour(x, y)` per texel, `cell` px a texel.
 */
export function grain(
  c: Ctx,
  box: { x: number; y: number; w: number; h: number },
  cell: number,
  colour: (x: number, y: number) => RGB | RGBA,
) {
  c.save();
  c.clip();
  texture(c, box.x, box.y, box.w, box.h, cell, colour);
  c.restore();
}

/**
 * How much a point inside a round mass (u, v from its middle, in its
 * radii) faces the top-left sun: 1 lit, 0 in its own shade.
 */
export const litFrom = (u: number, v: number) =>
  clamp01(0.55 - u * 0.38 - v * 0.48);
