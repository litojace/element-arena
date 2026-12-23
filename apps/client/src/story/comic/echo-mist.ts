/**
 * What fills an Echo standing before a busy wall: a pale mist in its own
 * outline, so the wall's lines don't run through its face. It is less
 * see-through than an Echo in the open, and as pale.
 */
import type { ComicActor } from "./comic-types";

/** How see-through an Echo is in the open, and with mist in it. */
export const ECHO_ALPHA = 0.65;
const MISTED_ALPHA = 0.9;
/** The mist: Promenade marble in the shade, over the figure's own colors. */
const MIST = "rgba(232, 226, 232, 0.36)";

export const echoAlpha = ({ echo }: Pick<ComicActor, "echo">) =>
  !echo ? 1 : echo === "misted" ? MISTED_ALPHA : ECHO_ALPHA;

/** Fill what is drawn on `canvas` with mist, and nothing round it. */
export function mistOver(c: CanvasRenderingContext2D) {
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = MIST;
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  c.restore();
}
