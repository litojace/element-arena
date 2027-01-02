/** Somebody on stairs that go down behind a door's sill: the sill cuts off what
 *  of them is lower, and the dark down there lies on them. */
import { SHEET } from "../cast/figure-sheet";
import type { DrawsOn } from "../cast/roof-actors";

/** The stairwell's dark (roof/stairs-down.ts). */
const DARK = "rgb(6, 4, 12)";

interface BehindSill {
  /** So much of them is under the sill's line, in heights from their feet. */
  hidden: number;
  /** How much of the dark is on them, 0 to 1. */
  dark?: number;
}
export const behindSill =
  ({ hidden, dark = 0 }: BehindSill): DrawsOn =>
  ({ c, p }) => {
    const { width, height } = c.canvas,
      sill = p.y - hidden * SHEET.dense;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "source-atop";
    c.globalAlpha = dark;
    c.fillStyle = DARK;
    c.fillRect(0, 0, width, height);
    c.globalCompositeOperation = "destination-out";
    c.globalAlpha = 1;
    c.fillRect(0, sill, width, height - sill);
    c.restore();
  };
