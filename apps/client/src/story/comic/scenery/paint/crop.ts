/**
 * A layer that covers part of the frame, saved as that part: a full-frame
 * picture holds every empty pixel in memory once decoded (8 MB each).
 */
import type { SceneBox } from "../../backdrops/backdrop";
import { DEN_SCALE, type ScenePicture } from "./scene-picture";

/** What `paint` draws over the whole frame, cut to `box` of it. */
export const cropped = (
  { x, y, w, h }: SceneBox,
  paint: ScenePicture["paint"],
): ScenePicture => ({
  w,
  h,
  scale: DEN_SCALE,
  paint: (c) => {
    c.save();
    c.translate(-x, -y);
    paint(c);
    c.restore();
  },
});
