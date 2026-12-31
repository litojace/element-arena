/**
 * The soft shades laid on the ground in one frame, under whoever stands there
 * and under what is put down, for check-shades.mts: one that is there in one
 * picture and gone in the next reads as a flicker.
 */
import { FRAME } from "./camera";

/** In pixels of the picture, and how dark its middle is, 0 to 1. */
export interface LaidShade {
  x: number;
  y: number;
  wide: number;
  dark: number;
}
/** Notes one laid at `x`, `y` in what `c` draws in now. */
export function noteShade(
  c: CanvasRenderingContext2D,
  shades: LaidShade[] | undefined,
  { x, y, wide, dark }: LaidShade,
) {
  if (!shades) return;
  const place = c.getTransform(),
    at = place.transformPoint({ x, y });
  shades.push({
    ...{ x: at.x, y: at.y, dark },
    wide: wide * Math.hypot(place.a, place.b),
  });
}
const isInPicture = ({ x, y, wide }: LaidShade) =>
  x + wide > 0 && x - wide < FRAME.width && y > 0 && y < FRAME.height;

/** How much darker or paler one may be in the next picture. */
export const AT_ONCE = 0.12;

/** Those in `these` that `those`, a picture earlier or later, has not, or has
 *  much paler. */
export function shadesAlone(
  these: readonly LaidShade[],
  those: readonly LaidShade[],
): { shade: LaidShade; by: number }[] {
  return these.filter(isInPicture).flatMap((shade) => {
    const near = those.filter(
        (it) => Math.hypot(it.x - shade.x, it.y - shade.y) < shade.wide,
      ),
      by = shade.dark - Math.max(0, ...near.map((it) => it.dark));
    return by > AT_ONCE ? [{ shade, by }] : [];
  });
}
