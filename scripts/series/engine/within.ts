/**
 * A picture laid only where others have paint. So an arm that lies over
 * something that is not its own fur (the bag it hugs, the scarf it wears) gets
 * its line along both sides there, all the way up, and is open only into its
 * own body; and that body's own picture, the belly's round edge too, runs on
 * over the root of a limb that grows out of it.
 */
import { newCanvas } from "./paint";

export type Draw = (c: CanvasRenderingContext2D) => void;
let sheets: readonly ReturnType<typeof newCanvas>[] | undefined;

/** Lays `picture` on `c` where every one of `masks` has paint, all of it in
 *  one piece. All of them
 *  draw in the view `c` has. */
export function drawWithin(
  c: CanvasRenderingContext2D,
  picture: Draw,
  ...masks: readonly Draw[]
) {
  const { width, height } = c.canvas;
  if (sheets?.[0].canvas.width !== width || sheets[0].canvas.height !== height)
    sheets = [newCanvas(width, height), newCanvas(width, height)];
  const [laid, mask] = sheets,
    view = c.getTransform();
  const onto = (sheet: typeof laid, draw: Draw) => {
    sheet.c.setTransform(1, 0, 0, 1, 0, 0);
    sheet.c.clearRect(0, 0, width, height);
    sheet.c.setTransform(view);
    draw(sheet.c);
    sheet.c.setTransform(1, 0, 0, 1, 0, 0);
  };
  onto(laid, picture);
  laid.c.globalCompositeOperation = "destination-in";
  for (const draw of masks) {
    onto(mask, draw);
    laid.c.drawImage(mask.canvas, 0, 0);
  }
  laid.c.globalCompositeOperation = "source-over";
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(laid.canvas, 0, 0);
  c.restore();
}
