/** Shadopus in the black under the water tank, right before our eye at the
 *  floor: a darker shape, one pink eye, one arm with an open palm. Over the
 *  finished picture, in frame pixels: it is nearer than all else. */
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { drawEye } from "../../../props/ink-eye";
import { drawLump, type Lump } from "./ink-lump";
import { drawPalmArm, type PalmArm, type PalmMoment } from "./open-palm";

const LUMP: Lump = { x: 150, foot: 1025, half: 400, tall: 395, runsOut: 1.1 },
  EYE = { x: 262, y: 778, eye: 80, bark: 0, arms: [] } as const;
/** Out of the dark low at its side, far from its eye, and along the floor; its
 *  palm is up before Coilemur. */
const ARM: PalmArm = {
  way: [
    [
      [395, 985],
      [480, 1090],
      [560, 1165],
      [690, 1160],
    ],
    [
      [690, 1160],
      [850, 1155],
      [968, 1085],
      [985, 960],
    ],
    [
      [985, 960],
      [996, 870],
      [900, 835],
      [880, 900],
    ],
    [
      [880, 900],
      [872, 938],
      [912, 952],
      [924, 924],
    ],
  ],
  half: { arm: 52, palm: 114, tip: 14 },
};

/** Weak on the wet floor under it, and gone before the picture's foot. */
const MIRROR = { from: 1270, gone: 1720, strong: 0.3, soft: 5 } as const;
function drawMirror(c: CanvasRenderingContext2D, palm: PalmMoment) {
  const { width, height } = FRAME,
    layer = newCanvas(width, height);
  layer.c.save();
  layer.c.translate(0, 2 * MIRROR.from);
  layer.c.scale(1, -1);
  drawPalmArm(layer.c, ARM, palm);
  layer.c.restore();
  const fades = layer.c.createLinearGradient(0, MIRROR.from, 0, MIRROR.gone);
  fades.addColorStop(0, "#000");
  fades.addColorStop(1, "#0000");
  layer.c.globalCompositeOperation = "destination-in";
  layer.c.fillStyle = fades;
  layer.c.fillRect(0, 0, width, height);
  c.save();
  c.globalAlpha = MIRROR.strong;
  c.filter = `blur(${MIRROR.soft}px)`;
  c.drawImage(layer.canvas, 0, 0);
  c.restore();
}

export const underTheTank =
  ({
    open,
    palm,
    swells = 1,
    nearer = { size: 1, x: 0, y: 0 },
  }: {
    open: number;
    palm?: PalmMoment;
    /** Below 1 it hasn't come all the way out of the dark yet. */
    swells?: number;
    /** Seen from nearer: so much larger, and moved by so many pixels. */
    nearer?: { size: number; x: number; y: number };
  }) =>
  (c: CanvasRenderingContext2D) => {
    c.save();
    c.translate(nearer.x, nearer.y);
    c.scale(nearer.size, nearer.size);
    drawLump(c, {
      ...LUMP,
      half: LUMP.half * swells,
      tall: LUMP.tall * swells ** 0.5,
    });
    if (palm) {
      drawMirror(c, palm);
      drawPalmArm(c, ARM, palm);
    }
    drawEye(c, EYE, { open, x: 0.5, y: 0.06 });
    c.restore();
  };
