/** Whether the box on a head would stay there: its middle stands over the
 *  head's own middle, from every side. For draw-cut.mts. */
import { CELL_SCALE } from "../../../engine/figures";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { BoxView } from "../../../props/box-view";
import { onHeadCorners, type BoxOnHead } from "./held-box";
import { tippingFault, weighed } from "./tipping";

/** Posed already: where the head and the box on it are, both in `p`'s
 *  picture. */
export function onHeadFaults(
  studio: Studio,
  p: Placed,
  box: BoxOnHead,
  view: BoxView,
): string[] {
  const { figures } = studio,
    { x, y, width, height } = figures.cellOf(p.id),
    sheet = new OffscreenCanvas(width, height).getContext("2d")!;
  figures.drawOnly(["head"]);
  sheet.drawImage(figures.canvas, x, y, width, height, 0, 0, width, height);
  const { middle, wide } = weighed(sheet.getImageData(0, 0, width, height)),
    size = studio.sizeOf(p) / CELL_SCALE,
    corners = onHeadCorners(studio, p, box, view),
    over = corners.reduce((sum, at) => sum + at.x, 0) / corners.length,
    fault = tippingFault(over, {
      middle: p.x + (middle - width / 2) * size,
      wide: wide * size,
    });
  return fault ? [fault] : [];
}
