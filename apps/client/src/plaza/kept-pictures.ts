/**
 * What the Plaza's canvas keeps instead of drawing afresh in every frame
 * (docs/network-performance.md, "Heat"): the enlarged ground while the camera
 * rests, and the pictures drawn well under their own size.
 */
import { onHidden } from "../app/lifecycle";
import { blendsLikeChromium, drawFromKept, KeptShrinks } from "./kept-shrinks";
import { StillGround } from "./still-ground";
import { isStillPicture } from "./still-pictures";

export function keepPictures(ctx: CanvasRenderingContext2D) {
  const ground = new StillGround(),
    shrinks = new KeptShrinks();
  /** Have a canvas draw from the same kept pictures. */
  const drawnBy = (g: CanvasRenderingContext2D) => {
    if (blendsLikeChromium(navigator.userAgent))
      drawFromKept(g, shrinks, isStillPicture);
  };
  drawnBy(ctx);
  /** Let it all go (up to 24 MB and a screen's worth); it is made again. */
  const release = () => {
    ground.release();
    shrinks.release();
  };
  // A hidden page: nobody looks, and the system may want the memory, or take
  // back what the graphics card holds.
  const stopHidden = onHidden(release);
  return {
    ground,
    drawnBy,
    /** Say so before each frame is drawn, at `now` (ms). */
    nextFrame: (now: number) => shrinks.nextFrame(now),
    release,
    /** The Plaza closes for good. */
    stop() {
      stopHidden();
      release();
    },
  };
}
