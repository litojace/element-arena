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

/** A small picture `w` by `h` units, at the same scale. */
export const piece = (
  w: number,
  h: number,
  paint: (c: Ctx) => void,
): ScenePicture => ({ w, h, scale: DEN_SCALE, paint });
