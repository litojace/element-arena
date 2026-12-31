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

/** Its soft end, in shares of the way from its tip to its root. */
const SOFT = 0.3;
/** Apart from the others: what it draws may itself be laid within something. */
let grown: Sheet | undefined;
/** Lays a limb on `c` whole from its tip, `much` of the way up to its root (0
 *  to 1), and soft into what is there from then on: so it comes out over its
 *  body without ever being seen through. Its ends are in the view `c` has. */
export function drawFromTip(
  c: CanvasRenderingContext2D,
  picture: Draw,
  { tip, root }: Readonly<Record<"tip" | "root", { x: number; y: number }>>,
  much: number,
) {
  if (much <= 0) return;
  if (much >= 1) return picture(c);
  const { width, height } = c.canvas;
  if (grown?.canvas.width !== width || grown.canvas.height !== height)
    grown = newCanvas(width, height);
  const on = grown.c;
  on.setTransform(1, 0, 0, 1, 0, 0);
  on.clearRect(0, 0, width, height);
  on.setTransform(c.getTransform());
  picture(on);
  const fades = on.createLinearGradient(tip.x, tip.y, root.x, root.y),
    whole = much * (1 + SOFT) - SOFT;
  fades.addColorStop(Math.max(0, whole), "#000");
  fades.addColorStop(Math.min(1, whole + SOFT), "#0000");
  on.save();
  on.globalCompositeOperation = "destination-in";
  on.fillStyle = fades;
  on.fillRect(-1e5, -1e5, 2e5, 2e5);
  on.restore();
  lay(c, grown);
}
