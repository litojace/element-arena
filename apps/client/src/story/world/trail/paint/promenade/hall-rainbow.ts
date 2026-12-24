/**
 * Prismell's rainbow over the Sun Atrium: the comic's own, six bands of
 * color and the one that stayed gray (prism-rainbow.ts). It stands behind
 * the hall, its feet melting into the hedge on either side. Painted at the
 * comic's size and drawn down, as the props are (comic-prop.ts).
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import {
  RAINBOW,
  rainbowArch,
} from "../../../../comic/scenery/paint/prism-rainbow";
import { FRAME } from "../../../../comic/scenery/vale-frame";
import type { Placement } from "../trail-placement";

/** The arch on its sheet, and how much smaller it stands on the trail. */
const ARCH = {
  x: FRAME.w / 2,
  y: 1080,
  outer: 1060,
  band: 50,
  thick: 0.94,
  feet: { from: 760, to: 1050 },
} as const;
const SIZE = 0.4;

/** How far the rainbow reaches along the picture, either side of the hall. */
export const underRainbow = ({ x }: Pick<Placement, "x">) => ({
  x0: x - ARCH.outer * SIZE,
  x1: x + ARCH.outer * SIZE,
});

export function hallRainbow(c: Ctx, hall: Placement) {
  const sheet = c.canvas.ownerDocument.createElement("canvas");
  sheet.width = FRAME.w;
  sheet.height = ARCH.feet.to;
  const own = sheet.getContext("2d");
  if (!own) throw new Error("trail: no 2D context for the hall's rainbow");
  rainbowArch(own, ARCH, (band) => RAINBOW[band]);
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(
    sheet,
    hall.x - ARCH.x * SIZE,
    hall.y - ARCH.y * SIZE,
    sheet.width * SIZE,
    sheet.height * SIZE,
  );
  c.restore();
  sheet.width = sheet.height = 0;
}
