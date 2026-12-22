/** A full-frame layer of any Coilworks place, at the size every scene saves. */
import { FRAME } from "../vale-frame";
import type { Ctx } from "./brush";
import { DEN_SCALE, type ScenePicture } from "./scene-picture";

export const layer = (
  paint: (c: Ctx) => void,
  { opaque = false } = {},
): ScenePicture => ({
  w: FRAME.w,
  h: FRAME.h,
  opaque,
  scale: DEN_SCALE,
  paint,
});

/**
 * What frames a shot from its left foot, `w` units wide: the frame's full
 * height, as the comic shows it (story-scenery.css, .is-left), painted from
 * its foot up in a box `h` high.
 */
export const leftPiece = (
  w: number,
  h: number,
  paint: (c: Ctx) => void,
): ScenePicture => ({
  w,
  h: FRAME.h,
  scale: DEN_SCALE,
  paint: (c) => {
    c.translate(0, FRAME.h - h);
    paint(c);
  },
});

/** A small picture `w` by `h` units, at the same scale. */
export const piece = (
  w: number,
  h: number,
  paint: (c: Ctx) => void,
): ScenePicture => ({ w, h, scale: DEN_SCALE, paint });
