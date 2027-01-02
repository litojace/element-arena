/**
 * A loop's picture: its drawings side by side (backdrops/loops.ts LoopSheet),
 * each in its own room.
 */
import type { LoopSheet } from "../../backdrops/loops";
import type { Ctx } from "./brush";
import { DEN_SCALE, type ScenePicture } from "./scene-picture";

/** `draw` paints the thing at `t` (0 to 1) of its loop, its root's middle at
 *  the origin. */
export const loopPicture = (
  { drawings, w, h, root }: LoopSheet,
  draw: (c: Ctx, t: number) => void,
): ScenePicture => ({
  w: w * drawings,
  h,
  scale: DEN_SCALE,
  paint(c) {
    for (let i = 0; i < drawings; i++) {
      c.save();
      // (Each keeps to its own room: nothing of it shows beside the next.)
      c.beginPath();
      c.rect(i * w, 0, w, h);
      c.clip();
      c.translate((i + 0.5) * w, root);
      draw(c, i / drawings);
      c.restore();
    }
  },
});

/** What stands in `picture` fades away into what it stands on. */
export const rooted = (
  picture: ScenePicture,
  { root }: LoopSheet,
): ScenePicture => ({
  ...picture,
  paint(c) {
    picture.paint(c);
    const fade = c.createLinearGradient(0, root - 9, 0, root + 1);
    fade.addColorStop(0, "rgba(0,0,0,0)");
    fade.addColorStop(1, "#000");
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = fade;
    c.fillRect(0, root - 9, picture.w, picture.h);
    c.globalCompositeOperation = "source-over";
  },
});
