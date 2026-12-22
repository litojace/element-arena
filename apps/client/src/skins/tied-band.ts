// A slim band tied round the brow, drawn at a width of its own and, on a
// redesigned head, stretched to meet the skull's edges.
import type { Kit } from "./modern-designs";
import { tiedRound } from "./head-stretch";

/** A band `w` wide each side of `x`, `h` deep, its ends' top edge at y + 2. */
export function tiedBand(
  k: Kit,
  x: number,
  y: number,
  w: number,
  fill: string,
  h: number,
) {
  const path = `M${x - w} ${y + 2}Q${x} ${y - 8} ${x + w} ${y + 2}L${x + w - 1} ${y + 2 + h}Q${x} ${y - 8 + h} ${x - w + 1} ${y + 2 + h}Z`;
  return tiedRound(k, y + 2 + h / 2, [x - w, x + w]).fit(k.path(path, fill));
}
