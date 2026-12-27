/**
 * Snoozaku's shape, for the card that says what comes next (chapter 3's
 * last page): the game's own 2.0 drawing of the boss as
 * one dark, solid figure in its lilac dusk, its face only just there, as
 * Tidelotl's on chapter 1's (tidelotl-shape.ts). Only an Echo is see-through.
 */
import { drawKeeper } from "../../../stickers/paint/keeper-figure";
import { css, hex } from "./brush";
import type { ScenerySet } from "./scene-picture";

/** Its roster lilac (#c9a3ff) at dusk, and the dark under it. */
const DUSK = hex("#65499c");
const DARK = hex("#281c4d");
/** How much of the drawing the dusk hides. */
const HIDES = 0.92;

/**
 * Its brow under the cap's fur, in the picture's pixels: an ellipse's middle,
 * half sizes and tilt. The drawing has only the fur's shade there, and the
 * page must not show through it.
 */
const BROW = { x: 348, y: 256, rx: 90, ry: 26, tilt: -0.29 };

const SIZE = { w: 552, h: 600 } as const;

export const SNOOZAKU_SHAPE_SET: ScenerySet = {
  id: "snoozaku-shape",
  pictures: {
    "snoozaku-shape": {
      ...SIZE,
      paint(c) {
        drawKeeper(
          c,
          { id: "somnara", pose: {}, facing: 1 },
          { x: SIZE.w / 2 + 8, y: 566, scale: 2 },
        );
        c.globalCompositeOperation = "destination-over";
        c.fillStyle = css(DUSK);
        c.beginPath();
        c.ellipse(BROW.x, BROW.y, BROW.rx, BROW.ry, BROW.tilt, 0, Math.PI * 2);
        c.fill();
        c.globalCompositeOperation = "source-atop";
        c.globalAlpha = HIDES;
        const dusk = c.createLinearGradient(0, 0, 0, SIZE.h);
        dusk.addColorStop(0, css(DUSK));
        dusk.addColorStop(1, css(DARK));
        c.fillStyle = dusk;
        c.fillRect(0, 0, SIZE.w, SIZE.h);
      },
    },
  },
};
