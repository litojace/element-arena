/** Shadopus in the black under the water tank, right before our eye at the
 *  floor: a darker shape, one pink eye, one arm with an open palm. Over the
 *  finished picture, in frame pixels: it is nearer than all else. */
import { FRAME } from "../../../engine/camera";
import { newCanvas, type Picture } from "../../../engine/paint";
import { INK_COLORS } from "../../../props/ink-colors";
import { drawEye } from "../../../props/ink-eye";
import { ease, mix } from "../../../engine/time";
import { drawLump, type Lump } from "./ink-lump";
import { bezier, evenly, TUBE_COLORS, tubePath } from "./ink-tube";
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

/** The thin arm that has the ring on its hooked tip, from the ring. */
const HOOK: {
  way: PalmArm["way"];
  half: { arm: number; end: number };
} = {
  way: [
    [
      [-120, 40],
      [-86, -56],
      [-20, -72],
      [14, -36],
    ],
    [
      [14, -36],
      [30, -14],
      [16, 8],
      [-4, 2],
    ],
  ],
  half: { arm: 26, end: 7 },
};
/** Its ring of keys, at its side by its eye: how many pixels to a cm. */
const KEYS = {
  x: 418,
  y: 800,
  size: 12,
  /** So far out they are wholly out of the black. */
  clear: 0.7,
} as const;
/** How much of them shows, 0 to 1: they come up out of the ink by degrees. */
export const keysShow = (out: number) => ease(out, 0, KEYS.clear);
export interface HeldKeys {
  art: Picture;
  /** How far they swing, in degrees. */
  swings: number;
  /** From 0, still in the ink, to 1. */
  out: number;
  /** So many pixels to our right they have pulled their ring, and the arm. */
  pulled?: number;
}
/** Violet at its tip, and as black as the ink it comes from. */
function drawHook(c: CanvasRenderingContext2D, { way, half }: typeof HOOK) {
  const spine = evenly(
      way.flatMap((curve) =>
        Array.from({ length: 30 }, (_, i) => bezier(...curve)(i / 29)),
      ),
      80,
    ),
    tube = { spine, half: (k: number) => mix(half.arm, half.end, k ** 0.8) },
    skin = c.createLinearGradient(...([...spine[0], ...spine[45]] as const));
  skin.addColorStop(0.35, INK_COLORS.accent);
  skin.addColorStop(1, TUBE_COLORS.skin);
  c.fillStyle = TUBE_COLORS.line;
  c.fill(tubePath(tube, { more: 5 }));
  c.fillStyle = skin;
  c.fill(tubePath(tube));
}
function paintKeys(
  c: CanvasRenderingContext2D,
  { art, swings, out, pulled = 0 }: HeldKeys,
) {
  const { x, y, size } = KEYS;
  c.save();
  c.translate(x - (1 - out) * 110 + pulled, y + (1 - out) * 30);
  c.save();
  c.rotate((swings * Math.PI) / 180);
  c.scale(size, size);
  c.drawImage(art.canvas, art.x, art.y, art.w, art.h);
  c.restore();
  drawHook(c, HOOK);
  c.restore();
}
function drawKeys(c: CanvasRenderingContext2D, keys: HeldKeys) {
  const shows = keysShow(keys.out);
  if (shows <= 0) return;
  if (shows === 1) return paintKeys(c, keys);
  // (All as one: nothing of the ring shows through the arm.)
  const layer = newCanvas(FRAME.width, FRAME.height);
  paintKeys(layer.c, keys);
  c.save();
  c.globalAlpha = shows;
  c.drawImage(layer.canvas, 0, 0);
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

/** At Coilemur. */
const AHEAD = { x: 0.5, y: 0.06 } as const;
export const underTheTank =
  ({
    open,
    palm,
    ends = "tip",
    looks = AHEAD,
    keys,
    swells = 1,
    deep = 0,
    nearer = { size: 1, x: 0, y: 0 },
  }: {
    open: number;
    palm?: PalmMoment;
    ends?: ArmEnds;
    /** Where the eye looks: to our right, and down, up to 1. */
    looks?: { x: number; y: number };
    keys?: HeldKeys;
    /** Below 1 it hasn't come all the way out of the dark yet. */
    swells?: number;
    /** Its foot is so many pixels lower, out of a picture from very near, and
     *  the arm's mirror with it. */
    deep?: number;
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
      tall: LUMP.tall * swells ** 0.5 + deep,
      foot: LUMP.foot + deep,
    });
    if (keys) drawKeys(c, keys);
    if (palm) {
      if (!deep) drawMirror(c, ARMS[ends], palm);
      drawPalmArm(c, ARMS[ends], palm);
    }
    drawEye(c, EYE, { open, ...looks });
    c.restore();
  };
