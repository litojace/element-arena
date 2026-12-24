/**
 * How the Roots' hall is lit when it is painted: softly, from the one place
 * the live light stands (roots-frame.ts), less the further away.
 */
import { HALL } from "../roots-frame";
import { ROOTS } from "./roots-palette";
import { clamp01, mix, type RGB } from "./brush";

const { light } = HALL;

/** How much of the light reaches a point: 1 beside it, little far away. */
export const reaches = (x: number, y: number) =>
  0.12 +
  0.88 * Math.exp(-(((x - light.x) / 1120) ** 2) - ((y - light.y) / 620) ** 2);

/** The way to the light from a point, as a unit vector. */
export function toLight(x: number, y: number) {
  const dx = light.x - x,
    dy = light.y - y,
    d = Math.hypot(dx, dy) || 1;
  return { x: dx / d, y: dy / d };
}

/** `col` as it looks where it turns `k` (-1 away to 1 straight) to the light. */
export function lit(
  col: RGB,
  bright: RGB,
  deep: RGB,
  k: number,
  x: number,
  y: number,
): RGB {
  const at = reaches(x, y);
  const turned = k > 0 ? mix(col, bright, k * at) : mix(col, deep, -k);
  return mix(ROOTS.dusk, turned, clamp01(0.46 + at * 0.7));
}
