/** Shadopus in the black under the water tank, right before our eye at the
 *  floor: a darker shape, one pink eye, one arm with an open palm. Over the
 *  finished picture, in frame pixels: it is nearer than all else. */
import { drawEye } from "../../../props/ink-eye";
import { drawLump, sinkInLump, type Lump } from "./ink-lump";
import { drawPalmArm, type PalmArm } from "./open-palm";

const LUMP: Lump = { x: 150, foot: 900, half: 400, tall: 330, runsOut: 1.1 },
  EYE = { x: 262, y: 712, eye: 80, bark: 0, arms: [] } as const;
/** Out of the dark under its eye, along the floor to us: what is nearer is
 *  thicker. */
const ARM: PalmArm = {
  way: [
    [120, 860],
    [380, 800],
    [640, 770],
    [600, 1050],
  ],
  ...{ thick: 50, half: 216 },
};

export const underTheTank =
  ({ open, palm = false }: { open: number; palm?: boolean }) =>
  (c: CanvasRenderingContext2D) => {
    drawLump(c, LUMP);
    if (palm) {
      drawPalmArm(c, ARM);
      sinkInLump(c, [130, 850], 230);
    }
    drawEye(c, EYE, { open, x: 0.5, y: 0.06 });
  };
