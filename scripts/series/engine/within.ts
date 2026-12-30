/**
 * A picture laid only where others have paint. So an arm that lies over
 * something that is not its own fur (the bag it hugs, the scarf it wears) gets
 * its line along both sides there, all the way up, and is open only into its
 * own body; and that body's own picture, the belly's round edge too, runs on
 * over the root of a limb that grows out of it.
 */
import { newCanvas } from "./paint";

export type Draw = (c: CanvasRenderingContext2D) => void;
type Sheet = ReturnType<typeof newCanvas>;
let sheets: readonly [laid: Sheet, mask: Sheet, both: Sheet] | undefined;

/** Three clean sheets as big as `c`, and how to draw on one in its view. */
function sheetsFor(c: CanvasRenderingContext2D) {
  const { width, height } = c.canvas;
  if (sheets?.[0].canvas.width !== width || sheets[0].canvas.height !== height)
    sheets = [
      newCanvas(width, height),
      newCanvas(width, height),
      newCanvas(width, height),
    ];
  const view = c.getTransform();
  const onto = (sheet: Sheet, draw: Draw) => {
    sheet.c.setTransform(1, 0, 0, 1, 0, 0);
    sheet.c.clearRect(0, 0, width, height);
    sheet.c.setTransform(view);
    draw(sheet.c);
    sheet.c.setTransform(1, 0, 0, 1, 0, 0);
  };
  return { sheets, onto };
}
/** One sheet on the other, pixel on pixel. */
function lay(
  on: CanvasRenderingContext2D,
  { canvas }: Sheet,
  how: GlobalCompositeOperation = "source-over",
) {
  on.save();
  on.setTransform(1, 0, 0, 1, 0, 0);
  on.globalCompositeOperation = how;
  on.drawImage(canvas, 0, 0);
  on.restore();
}

/** Lays `picture` on `c` where every one of `masks` has paint, all of it in
 *  one piece. All of them
 *  draw in the view `c` has. */
export function drawWithin(
  c: CanvasRenderingContext2D,
  picture: Draw,
  ...masks: readonly Draw[]
) {
  const { sheets, onto } = sheetsFor(c),
    [laid, mask] = sheets;
  onto(laid, picture);
  for (const draw of masks) {
    onto(mask, draw);
    lay(laid.c, mask, "destination-in");
  }
  lay(c, laid);
}
/** Lays `picture` on `c`, but where all of `masks` have paint. */
export function drawBut(
  c: CanvasRenderingContext2D,
  picture: Draw,
  first: Draw,
  ...masks: readonly Draw[]
) {
  const { sheets, onto } = sheetsFor(c),
    [laid, mask, both] = sheets;
  onto(laid, picture);
  onto(both, first);
  for (const draw of masks) {
    onto(mask, draw);
    lay(both.c, mask, "destination-in");
  }
  lay(laid.c, both, "destination-out");
  lay(c, laid);
}
