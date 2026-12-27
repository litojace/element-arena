import { flat, line } from "../../../champion-redesign/kit";
import type { Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import type { Kit } from "../types";

/**
 * Samurai armor is rows of lacquered plates, each hung from the row above it
 * by silk laces. One piece of it, a breastplate or a single hanging panel.
 */
export interface LacedPlates {
  lacquer: Fabric;
  lace: Fabric;
  /** The gilt edge along the foot of every row. */
  gilt: string;
  ink: string;
}
export interface LacedPiece {
  on: Drape;
  from: number;
  to: number;
  rows: number;
  /** Where the laces run, as shares of the way round. */
  laces: readonly number[];
  /** Its outline, where that is not just the rows' own. */
  cut?: string;
}
export const lacedPlates = (
  k: Kit,
  name: string,
  { lacquer, lace, gilt, ink }: LacedPlates,
  { on, from, to, rows, laces, cut = on.band(from, to) }: LacedPiece,
) => {
  const tall = (to - from) / rows,
    a = on.spot(-1, from),
    b = on.spot(1, to);
  let plates = "",
    cords = "";
  for (let row = 0; row < rows; row++) {
    const top = from + row * tall,
      foot = top + tall;
    plates +=
      flat(on.band(top, top + tall * 0.3), lacquer.deep, 0.6) +
      line(on.level(top + tall * 0.48), lacquer.light, 0.9, 0.55) +
      line(on.level(foot - 1.1), gilt, 1.2) +
      line(on.level(foot), ink, 1.3);
    for (const u of laces) {
      const { x, y } = on.spot(u, top + 0.6),
        end = on.spot(u, foot - 2.4);
      cords += `M${x.toFixed(1)} ${y.toFixed(1)}L${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    }
  }
  return k.form(
    cut,
    clothFill(k, name, lacquer, [a.x, a.y, b.x, b.y]),
    plates +
      line(cords, ink, 4.2, 0.8) +
      line(cords, lace.base, 2.9) +
      // Two cords side by side, not one ribbon.
      line(cords, lace.deep, 0.7, 0.8),
  );
};
