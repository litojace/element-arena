/**
 * A leaf near enough to count (gardens-topiary.ts), by daylight colours.
 */
import { css, ink, mix, tone, type Ctx, type RGB } from "./brush";
import { rod } from "./gardens-build";
import { GARDEN } from "./gardens-palette";

/** A hedge's green for `light` 0, in its own shade, to 1, in the light. */
export const leafGreen = (light: number): RGB =>
  light < 0.45
    ? mix(GARDEN.hedgeDeep, GARDEN.hedge, light / 0.45)
    : mix(GARDEN.hedge, GARDEN.hedgeLit, (light - 0.45) / 0.55);

/** One leaf of a hedge near the eye, `s` long, its midrib a lighter line. */
export function leaf(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  a: number,
  col: RGB,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(-s / 2, 0);
  c.quadraticCurveTo(-s * 0.05, -s * 0.36, s / 2, 0);
  c.quadraticCurveTo(-s * 0.05, s * 0.36, -s / 2, 0);
  c.fillStyle = css(col);
  c.fill();
  ink(c, 0.9, 0.38);
  c.beginPath();
  c.moveTo(-s * 0.42, 0);
  c.lineTo(s * 0.32, 0);
  rod(c, 1.3, css(tone(col, 0.22), 0.5));
  c.restore();
}
