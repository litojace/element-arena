/** A picture that hangs lower than it was drawn on some of its way: line, fur
 *  and all, as one soft thing. */
import { newCanvas } from "./paint";
import type { Draw } from "./within";

export interface Sags {
  /** Between these two, in the pen's units. */
  from: number;
  to: number;
  /** What is above this line stays as it is. */
  under: number;
  /** How much longer it is there under that line: 1 as it is. */
  longer: (x: number) => number;
}
let sheets: readonly ReturnType<typeof newCanvas>[] | undefined;

/** Lays `picture` on `c`, column by column. (Its view may not be turned.) */
export function drawSagging(
  c: CanvasRenderingContext2D,
  picture: Draw,
  { from, to, under, longer }: Sags,
) {
  const { width, height } = c.canvas,
    view = c.getTransform();
  if (sheets?.[0].canvas.width !== width || sheets[0].canvas.height !== height)
    sheets = [newCanvas(width, height), newCanvas(width, height)];
  const [plain, hung] = sheets;
  for (const sheet of sheets) {
    sheet.c.setTransform(1, 0, 0, 1, 0, 0);
    sheet.c.clearRect(0, 0, width, height);
  }
  plain.c.setTransform(view);
  picture(plain.c);
  hung.c.drawImage(plain.canvas, 0, 0);
  const column = (x: number) => Math.round(view.a * x + view.e),
    top = Math.round(view.d * under + view.f),
    first = Math.max(0, column(from)),
    last = Math.min(width, column(to));
  hung.c.clearRect(first, top, last - first, height - top);
  for (let x = first; x < last; x++) {
    const by = longer((x + 0.5 - view.e) / view.a);
    hung.c.drawImage(
      plain.canvas,
      ...([x, top, 1, height - top] as const),
      ...([x, top, 1, (height - top) * by] as const),
    );
  }
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(hung.canvas, 0, 0);
  c.restore();
}
