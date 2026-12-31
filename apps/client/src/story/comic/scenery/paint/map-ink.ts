/**
 * The night map's own brushes (map-night.ts): its colors, the dens' pen, and
 * a solid lit from above. Everything raised off the map goes through
 * `solid`, so it all stands in one light: the moon, high and to the left.
 */
import { css, mix, pen, trace, type Ctx, type RGB } from "./brush";

export type XY = readonly [number, number];

export const NIGHT: RGB = [24, 27, 54];
export const LAND: RGB = [47, 54, 88];
export const INK: RGB = [13, 15, 32];
export const CREAM: RGB = [255, 243, 214];
export const MOON: RGB = [214, 224, 255];
/** A medal's radius, map units. */
export const DISC = 68;

/** Stroke the path with the dens' pen, `w` den units wide. */
export function line(c: Ctx, w: number, col: RGB, a = 1) {
  c.lineWidth = pen(w);
  c.lineCap = c.lineJoin = "round";
  c.strokeStyle = css(col, a);
  c.stroke();
}

export const lit = (col: RGB, k: number) => mix(col, MOON, k);
export const shaded = (col: RGB, k: number) => mix(col, INK, k);

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface SolidLook {
  /** Light on its top and shade at its foot, 0..1. */
  top?: number;
  foot?: number;
  /** A round body: its left side lit and its right in shade, 0..1. */
  round?: number;
  /** The outline, den units in the current scale (0: none). */
  outline?: number;
}

/** A raised shape in `box`: lit on top, darker to its foot, inked round. */
export function solid(
  c: Ctx,
  path: (c: Ctx) => void,
  box: Box,
  col: RGB,
  { top = 0.42, foot = 0.5, round = 0, outline = 0.07 }: SolidLook = {},
) {
  const body = c.createLinearGradient(0, box.y, 0, box.y + box.h);
  body.addColorStop(0, css(lit(col, top)));
  body.addColorStop(0.45, css(col));
  body.addColorStop(1, css(shaded(col, foot)));
  path(c);
  c.fillStyle = body;
  c.fill();
  if (round > 0) {
    const side = c.createLinearGradient(box.x, 0, box.x + box.w, 0);
    side.addColorStop(0, css(MOON, 0.1 * round));
    side.addColorStop(0.28, css(MOON, 0.5 * round));
    side.addColorStop(0.5, css(MOON, 0));
    side.addColorStop(1, css(INK, 0.65 * round));
    path(c);
    c.fillStyle = side;
    c.fill();
  }
  if (outline > 0) {
    path(c);
    line(c, outline, INK);
  }
}

/** `solid` for a polygon. */
export function block(c: Ctx, pts: readonly XY[], col: RGB, look?: SolidLook) {
  const xs = pts.map(([x]) => x),
    ys = pts.map(([, y]) => y);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  const box = { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  solid(c, (p) => trace(p, pts), box, col, look);
}

/** `solid` for a box. */
export const bar = (
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  col: RGB,
  look?: SolidLook,
) =>
  block(
    c,
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    col,
    look,
  );
