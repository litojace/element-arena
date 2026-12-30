/** At night: a thin cool light along the upper edges of whoever stands in the
 *  dark, just inside the ink, so that a head doesn't sink into the mountains. */
import { newCanvas } from "../../../engine/paint";

export interface Rim {
  color: string;
  /** How strong, 0 to 1. */
  much: number;
}
/** On a sheet of `SHEET.dense` (roof-actors.ts), in pixels: past the ink, how
 *  wide, how soft. */
const INK = 9,
  WIDE = 10,
  SOFT = 2;
type Sheet = ReturnType<typeof newCanvas>;
let work: Sheet | undefined;
export function lightItsRim({ canvas, c }: Sheet, { color, much }: Rim) {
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
  lay("destination-in", INK);
  lay("destination-out", INK + WIDE);
  rim.globalCompositeOperation = "source-in";
  rim.fillStyle = color;
  rim.fillRect(0, 0, width, height);
  rim.globalCompositeOperation = "source-over";
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.globalAlpha = much;
  c.filter = `blur(${SOFT}px)`;
  c.drawImage(work.canvas, 0, 0);
  c.restore();
}
