/**
 * A picture cut to the part of the frame it draws on, so a small light or a
 * rail costs its own pixels, not a whole frame's 8 MB decoded. The backdrop
 * gives the same box (backdrops/backdrop.ts, ScenePiece.box).
 */
import type { SceneBox } from "../../backdrops/backdrop";
import { FRAME } from "../vale-frame";
import type { Ctx } from "./brush";
import { DEN_SCALE, type ScenePicture } from "./scene-picture";

/** What `paint` draws in the frame, cut to `box`. */
export const cut = (
  box: SceneBox,
  paint: ScenePicture["paint"],
): ScenePicture => ({
  w: box.w,
  h: box.h,
  scale: DEN_SCALE,
  paint: (c) => {
    c.save();
    c.translate(-box.x, -box.y);
    paint(c);
    c.restore();
    refuseCutLight(c, box);
  },
});

/** Light that runs past its box would end in a straight line: say where. */
function refuseCutLight(c: Ctx, box: SceneBox) {
  const { width: w, height: h } = c.canvas;
  const edges: [string, boolean, number, number, number, number][] = [
    ["left", box.x > 0, 0, 0, 1, h],
    ["right", box.x + box.w < FRAME.w, w - 1, 0, 1, h],
    ["top", box.y > 0, 0, 0, w, 1],
    ["bottom", box.y + box.h < FRAME.h, 0, h - 1, w, 1],
  ];
  for (const [side, inside, x, y, ew, eh] of edges) {
    if (!inside) continue;
    const { data } = c.getImageData(x, y, ew, eh);
    for (let i = 3; i < data.length; i += 4)
      if (data[i] > 4)
        throw new Error(
          `light runs past the ${side} of its box ${JSON.stringify(box)}`,
        );
  }
}
