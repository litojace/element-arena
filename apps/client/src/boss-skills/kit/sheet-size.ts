// How large a boss's sheet is held in memory at each graphics level. A picture
// keeps its size on the court; only how fine it is drawn changes.
import type { BattleQuality } from "../../battle-quality";
import type { Cell } from "./sheets";

/** Each side of a sheet, of what was painted. Memory goes by its square. */
export const SHEET_SHARE: Record<BattleQuality, number> = {
  high: 1,
  medium: 0.75,
  low: 0.5,
};
/**
 * A sheet's share at a level. A `coarse` one is held as small on Medium as on
 * Low: large pictures of something that moves fast, where it doesn't show.
 */
export const shareOf = (level: BattleQuality, coarse: boolean) =>
  SHEET_SHARE[coarse && level === "medium" ? "low" : level];
/** x, y, width, height on a sheet (whole px). */
export type Spot = [number, number, number, number];

/** Where a picture is on a sheet held at `share` of its size. */
export const spotOf = ([x, y, w, h]: Cell, share: number): Spot => [
  Math.round(x * share),
  Math.round(y * share),
  Math.max(1, Math.round(w * share)),
  Math.max(1, Math.round(h * share)),
];
/**
 * The sheet at `share` of its size. Picture by picture, so none takes on a
 * neighbor's color or a soft edge where it meets the next stretch of itself.
 */
export function shrunk(
  sheet: CanvasImageSource & { width: number; height: number },
  cells: Record<string, Cell>,
  share: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(sheet.width * share);
  canvas.height = Math.ceil(sheet.height * share);
  const c = canvas.getContext("2d");
  if (!c) throw Error(`no canvas for a ${canvas.width}x${canvas.height} sheet`);
  c.imageSmoothingQuality = "high";
  for (const cell of Object.values(cells)) {
    const [x, y, w, h] = cell;
    c.drawImage(sheet, x, y, w, h, ...spotOf(cell, share));
  }
  return canvas;
}
