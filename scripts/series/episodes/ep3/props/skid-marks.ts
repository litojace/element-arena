/** Two bright lines in the wet where somebody's heels were dragged along, from
 *  where they dug them in to where they are. */
import { newCanvas } from "../../../engine/paint";
import { lying } from "../../ep2/kitchen/surfaces";
import { nearOf } from "../roof/near";
import type { Thing } from "../roof/placed-art";

/** How far each is before or behind its middle, and how wide, in heights. */
const HEELS = [-0.03, 0.13] as const,
  WIDE = 0.1,
  OVER_FLOOR = 0.004;
const SHEET = { long: 256, wide: 32 } as const;
/** Thin where it began, brightest along its middle. */
function paintMark() {
  const { canvas, c } = newCanvas(SHEET.long, SHEET.wide),
    along = c.createLinearGradient(0, 0, SHEET.long, 0),
    across = c.createLinearGradient(0, 0, 0, SHEET.wide);
  along.addColorStop(0, "rgba(206, 214, 255, 0)");
  along.addColorStop(0.35, "rgba(206, 214, 255, .75)");
  along.addColorStop(1, "rgba(232, 238, 255, .95)");
  c.fillStyle = along;
  c.fillRect(0, 0, SHEET.long, SHEET.wide);
  across.addColorStop(0, "rgba(0, 0, 0, 0)");
  across.addColorStop(0.5, "rgba(0, 0, 0, 1)");
  across.addColorStop(1, "rgba(0, 0, 0, 0)");
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = across;
  c.fillRect(0, 0, SHEET.long, SHEET.wide);
  return canvas;
}
let mark: HTMLCanvasElement | undefined;
/** `much`: how much of it is still to be seen; the rain takes it. */
export const skidMarks =
  (from: number, to: number, y: number, much = 1): Thing =>
  (lens) => {
    if (to - from < 0.01 || much <= 0) return [];
    mark ??= paintMark();
    const art = mark;
    return HEELS.map((off) => ({
      ...{ art, opaque: much, own: 0.6 },
      corners: lying(
        [from, to],
        [y + off - WIDE / 2, y + off + WIDE / 2],
        OVER_FLOOR,
      ),
      near: nearOf(lens, (from + to) / 2, y) - 0.5,
    }));
  };
