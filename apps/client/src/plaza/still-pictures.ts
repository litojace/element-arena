/**
 * Which pictures the Plaza draws never change once made: a fighter's painted
 * parts (bitmaps can't) and the Plaza's finished sprites. Any other canvas
 * may be painted again (the big screen's words, a part-way figure), so it is
 * never taken for one.
 */
import { GFX } from "../hub-art/gfx";
import type { StillPicture } from "./kept-shrinks";

/** Canvases looked up already: each is looked for once. */
const known = new WeakMap<HTMLCanvasElement, boolean>();

/** Whether a finished sprite (GFX.memo) is this canvas. */
const isSprite = (canvas: HTMLCanvasElement) =>
  GFX.cached().some(
    ([, made]) => (made as { c?: unknown } | undefined)?.c === canvas,
  );

export function isStillPicture(
  source: CanvasImageSource,
): source is StillPicture {
  if (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap)
    return true;
  if (!(source instanceof HTMLCanvasElement)) return false;
  let still = known.get(source);
  if (still === undefined) known.set(source, (still = isSprite(source)));
  return still;
}
