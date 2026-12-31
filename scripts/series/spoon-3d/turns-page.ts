/** In the page: the spoon at each turn of a grid (turns.json), as the film draws
 *  it. For draw-turns.mts. */
import { drawSpoon } from "../props/spoon-in-view";
import type { InTheBowl } from "../props/spoon-cream";
import type { SpoonView } from "../props/spoon-view";

export interface Turn {
  label: string;
  view: SpoonView;
  holds?: InTheBowl;
}
/** Of one cell, in cm, and pixels for the line over it. */
const CM = { wide: 55, high: 50 } as const,
  LINE = 26;

/** A sheet of them, `across` in a row and `cm` pixels to a cm, as a data URL. */
export function turnsSheet(
  turns: readonly Turn[],
  across: number,
  cm: number,
): string {
  const cell = { wide: CM.wide * cm, high: CM.high * cm, cm, line: LINE };
  const canvas = document.createElement("canvas"),
    rows = Math.ceil(turns.length / across);
  canvas.width = across * cell.wide;
  canvas.height = rows * (cell.high + cell.line);
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#fbeee2";
  c.fillRect(0, 0, canvas.width, canvas.height);
  turns.forEach(({ label, view, holds }, i) => {
    const x = (i % across) * cell.wide,
      y = Math.floor(i / across) * (cell.high + cell.line),
      way = ((view.turn ?? 0) * Math.PI) / 180,
      // (Its middle in the cell's middle.)
      half = 17 * Math.cos(((view.tip ?? 0) * Math.PI) / 180) * cell.cm;
    c.fillStyle = "#3a2119";
    c.font = "15px sans-serif";
    c.fillText(label, x + 10, y + 18);
    c.save();
    c.translate(
      x + cell.wide / 2 - half * Math.sin(way),
      y + cell.line + cell.high / 2 + half * Math.cos(way),
    );
    c.scale(cell.cm, cell.cm);
    drawSpoon(c, view, holds);
    c.restore();
  });
  return canvas.toDataURL("image/png");
}
