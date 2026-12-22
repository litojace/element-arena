/**
 * Sheets to work a part out on before it is laid down (docs/den-keepers.md,
 * "Painted once"). Never loaded by the game.
 */
import type { Ctx } from "../../../lobby-dens/paint-kit";

/** A picture as large as the part's, in its units. */
export function sheetLike(c: Ctx) {
  const canvas = document.createElement("canvas");
  canvas.width = c.canvas.width;
  canvas.height = c.canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.setTransform(c.getTransform());
  return ctx;
}
/** Painted in the sheet's own pixels. */
export const wholeSheet = (ctx: Ctx, paint: () => void) => {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  paint();
  ctx.restore();
};
