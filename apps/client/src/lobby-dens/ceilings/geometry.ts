/**
 * The painted ceilings in numbers (docs/lobby-dens.md, "The ceilings"): no
 * painter here, so a den's drawing can say where its ceiling's picture goes
 * without loading what paints it. Seen from the Treehouse roof's eye.
 */
import { X0, X1, Y0, type PaintRect } from "../kit";
import { EYE } from "../tree-roof/geometry";

/**
 * Each ceiling: `top`, where it meets the wall, and `foot`, the lower edge
 * of its picture (the beam along the wall's top, where the picture has it).
 */
export const CEILING = {
  cabin: { top: 0, foot: 36 },
  dojo: { top: 112, foot: 140 },
  space: { top: 100, foot: 100 },
  beach: { top: 48, foot: 48 },
} as const;
/** The nearest any ceiling is drawn: past the drawing's top edge. */
export const NEAR = 0.36;
/** A ceiling's height above the eye, where it meets the wall at `y`. */
export const heightAt = (y: number) => EYE.y - y;
/** A ceiling's picture: the whole width, from the drawing's top down. */
export const ceilingRect = (den: keyof typeof CEILING): PaintRect => ({
  x: X0,
  y: Y0,
  w: X1 - X0,
  h: CEILING[den].foot - Y0,
});
