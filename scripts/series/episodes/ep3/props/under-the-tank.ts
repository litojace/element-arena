/** Shadopus in the black under the water tank, right before our eye at the
 *  floor: a darker shape, one pink eye, one arm with an open palm. Over the
 *  finished picture, in frame pixels: it is nearer than all else. */
import { drawArm, drawEye, type Arm } from "../../../props/ink-eye";
import { drawLump, sinkInLump, type Lump } from "./ink-lump";
import { drawPalm } from "./open-palm";

const LUMP: Lump = { x: 150, foot: 900, half: 400, tall: 330, runsOut: 1.1 },
  EYE = { x: 262, y: 712, eye: 80, bark: 0, arms: [] } as const,
  PALM = { x: 560, y: 1080, half: 226 } as const;
/** From the palm to the shoulder: what is nearer to us is thicker. */
const ARM: Arm = {
  ...{ root: [566, 965], bend: [574, 790], tip: [130, 830] },
  ...{ thick: 76, curl: 1 },
};

export const underTheTank =
  ({ open, palm = false }: { open: number; palm?: boolean }, t = 0) =>
  (c: CanvasRenderingContext2D) => {
    drawLump(c, LUMP);
    if (palm) {
      drawArm(c, ARM, 1, t);
      // (Its thin end is the far one: that is in the dark.)
      sinkInLump(c, [165, 780], 250);
      drawPalm(c, PALM);
    }
    drawEye(c, EYE, { open, x: 0.75, y: 0.1 });
  };
