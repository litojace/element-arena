/** Shadopus in the black under the water tank, right before our eye at the
 *  floor: a darker shape, one pink eye, one arm with an open palm. Over the
 *  finished picture, in frame pixels: it is nearer than all else. */
import { FRAME } from "../../../engine/camera";
import { newCanvas, type Picture } from "../../../engine/paint";
import { INK_COLORS } from "../../../props/ink-colors";
import { drawEye } from "../../../props/ink-eye";
import { drawLump, type Lump } from "./ink-lump";
import { drawPalmArm, type PalmArm, type PalmMoment } from "./open-palm";

const LUMP: Lump = { x: 150, foot: 1025, half: 400, tall: 395, runsOut: 1.1 },
  EYE = { x: 262, y: 778, eye: 80, bark: 0, arms: [] } as const;
/** Out of the dark low at its side and along the floor, up before Coilemur: its
 *  end opens into a leaf, or stays a thin tip that curls. */
const ALONG_FLOOR = [
  [
    [310, 1010],
    [430, 1100],
    [560, 1160],
    [700, 1150],
  ],
  [
    [700, 1150],
    [835, 1140],
    [945, 1095],
    [950, 985],
  ],
] as const;
const ARMS = {
  leaf: {
    way: [
      ...ALONG_FLOOR,
      [
        [950, 985],
        [954, 925],
        [925, 885],
        [880, 862],
      ],
    ],
    half: { arm: 112, end: 26, leaf: 80 },
  },
  tip: {
    way: [
      ...ALONG_FLOOR,
      [
        [950, 985],
        [954, 880],
        [840, 865],
        [835, 945],
      ],
      [
        [835, 945],
        [833, 985],
        [880, 990],
        [885, 955],
      ],
    ],
    half: { arm: 112, end: 12, leaf: 12 },
  },
} as const satisfies Record<string, PalmArm>;
export type ArmEnds = keyof typeof ARMS;

/** Its ring of keys, at its side by its eye: how many pixels to a cm; and the
 *  fold of ink that holds the ring. */
const KEYS = {
  x: 418,
  y: 800,
  size: 12,
  fold: { long: 40, half: 17 },
} as const;
export interface HeldKeys {
  art: Picture;
  /** How far they swing, in degrees. */
  swings: number;
  /** From 0, still in the ink, to 1. */
  out: number;
}
function drawKeys(c: CanvasRenderingContext2D, { art, swings, out }: HeldKeys) {
  if (out <= 0) return;
  const { x, y, size, fold } = KEYS;
  c.save();
  c.translate(x - (1 - out) * 70, y);
  c.save();
  c.rotate((swings * Math.PI) / 180);
  c.scale(size, size);
  c.drawImage(art.canvas, art.x, art.y, art.w, art.h);
  c.restore();
  c.strokeStyle = INK_COLORS.accent;
  c.lineWidth = fold.half * 2;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-fold.long * 1.6, 6);
  c.quadraticCurveTo(-fold.long * 0.6, -fold.long * 0.7, 0, -20);
  c.stroke();
  c.restore();
}

/** Weak on the wet floor under it, and gone before the picture's foot. */
const MIRROR = { from: 1270, gone: 1720, strong: 0.3, soft: 5 } as const;
function drawMirror(
  c: CanvasRenderingContext2D,
  arm: PalmArm,
  palm: PalmMoment,
) {
  const { width, height } = FRAME,
    layer = newCanvas(width, height);
  layer.c.save();
  layer.c.translate(0, 2 * MIRROR.from);
  layer.c.scale(1, -1);
  drawPalmArm(layer.c, arm, palm);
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
    ends = "leaf",
    keys,
    swells = 1,
    nearer = { size: 1, x: 0, y: 0 },
  }: {
    open: number;
    palm?: PalmMoment;
    ends?: ArmEnds;
    keys?: HeldKeys;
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
    if (keys) drawKeys(c, keys);
    if (palm) {
      drawMirror(c, ARMS[ends], palm);
      drawPalmArm(c, ARMS[ends], palm);
    }
    drawEye(c, EYE, { open, x: 0.5, y: 0.06 });
    c.restore();
  };
