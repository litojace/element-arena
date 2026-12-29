/**
 * Prismell's shape, for the card that says what comes next (chapter 4's
 * last page): the game's own 2.0 drawing of the boss in its
 * roster gold, its face and its coil only just there.
 */
import { drawKeeper } from "../../../stickers/paint/keeper-figure";
import { css, hex } from "./brush";
import type { ScenerySet } from "./scene-picture";

/** Its roster gold (#ffe27a) late in the day, and the dark under it. */
const GOLD = hex("#d8a63a");
const DARK = hex("#6b431c");
/** How much of the drawing the gold hides. */
const HIDES = 0.86;

const SIZE = { w: 480, h: 484 } as const;

export const PRISMELL_SHAPE_SET: ScenerySet = {
  id: "prismell-shape",
  pictures: {
    "prismell-shape": {
      ...SIZE,
      paint(c) {
        drawKeeper(
          c,
          { id: "prismatail", pose: {}, facing: 1 },
          { x: 240, y: 440, scale: 1.92 },
        );
        c.globalCompositeOperation = "source-atop";
        c.globalAlpha = HIDES;
        const gold = c.createLinearGradient(0, 0, 0, SIZE.h);
        gold.addColorStop(0, css(GOLD));
        gold.addColorStop(1, css(DARK));
        c.fillStyle = gold;
        c.fillRect(0, 0, SIZE.w, SIZE.h);
      },
    },
  },
};
