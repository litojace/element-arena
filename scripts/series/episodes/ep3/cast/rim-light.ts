/** At night: a thin cool light along the upper edges of whoever stands in the
 *  dark, just inside the ink, so that a head doesn't sink into the mountains. */
import { newCanvas, type Picture } from "../../../engine/paint";

export interface Rim {
  color: string;
  /** How strong, 0 to 1. */
  much: number;
}
/** On a sheet of `SHEET.dense` (roof-actors.ts), 8 pixels a cm: past the ink,
 *  how wide, how soft. */
const INK = 9,
  WIDE = 10,
  SOFT = 2;
const SHEET_DENSE = 8;
type Sheet = ReturnType<typeof newCanvas>;
let work: Sheet | undefined;
/** `scale`: how dense `sheet` is against that one. */
export function lightItsRim(
  { canvas, c }: Sheet,
  { color, much }: Rim,
  scale = 1,
) {
  const { width, height } = canvas;
  if (work?.canvas.width !== width || work.canvas.height !== height)
    work = newCanvas(width, height);
  const rim = work.c;
  const lay = (how: GlobalCompositeOperation, down: number) => {
    rim.globalCompositeOperation = how;
    rim.drawImage(canvas, 0, down);
  };
  rim.clearRect(0, 0, width, height);
  lay("source-over", 0);
  lay("destination-in", INK * scale);
  lay("destination-out", (INK + WIDE) * scale);
  rim.globalCompositeOperation = "source-in";
  rim.fillStyle = color;
  rim.fillRect(0, 0, width, height);
  rim.globalCompositeOperation = "source-over";
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.globalAlpha = much;
  c.filter = `blur(${SOFT * scale}px)`;
  c.drawImage(work.canvas, 0, 0);
  c.restore();
}
/** A thing's own picture, in cm, with that light on it. */
export function withRim(art: Picture, rim?: Rim): Picture {
  if (!rim) return art;
  const sheet = newCanvas(art.canvas.width, art.canvas.height);
  sheet.c.drawImage(art.canvas, 0, 0);
  lightItsRim(sheet, rim, art.canvas.width / art.w / SHEET_DENSE);
  return { ...art, canvas: sheet.canvas };
}
