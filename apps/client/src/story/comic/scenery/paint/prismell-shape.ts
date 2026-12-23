/**
 * Prismell's shape, for the card that says what comes next (chapter 4's
 * last page): the game's own drawing of the boss (boss-prismell.ts) in its
 * roster gold, its face and its coil only just there.
 */
import { drawPrismellStill } from "../../../../boss-prismell";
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
        drawPrismellStill(c, 248, 448, 2.62);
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
