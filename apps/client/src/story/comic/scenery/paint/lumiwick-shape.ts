/**
 * Lumiwick's shape, for the card that says what comes next (chapter 5's
 * last page): the game's own 2.0 drawing of the boss
 * as an ember far off in the dark, small and high, its face only just there.
 */
import { drawKeeper } from "../../../stickers/paint/keeper-figure";
import { bloom, css, hex } from "./brush";
import type { ScenerySet } from "./scene-picture";

/** Its roster orange (#ff8a4f) burning low, and the dark under it. */
const EMBER = hex("#d9703a");
const DARK = hex("#5e2414");
/** How much of the drawing the ember hides. */
const HIDES = 0.88;

/** Most of the picture is the dark under it. */
const SIZE = { w: 560, h: 640 } as const;
const HIGH = { x: 280, foot: 350, k: 1.35 } as const;

export const LUMIWICK_SHAPE_SET: ScenerySet = {
  id: "lumiwick-shape",
  pictures: {
    "lumiwick-shape": {
      ...SIZE,
      paint(c) {
        drawKeeper(
          c,
          { id: "emberwing", pose: {}, facing: 1 },
          { x: HIGH.x, y: HIGH.foot, scale: HIGH.k },
        );
        c.globalCompositeOperation = "source-atop";
        c.globalAlpha = HIDES;
        const ember = c.createLinearGradient(0, 40, 0, HIGH.foot);
        ember.addColorStop(0, css(EMBER));
        ember.addColorStop(1, css(DARK));
        c.fillStyle = ember;
        c.fillRect(0, 0, SIZE.w, SIZE.h);
        // The little light it keeps up there.
        c.globalCompositeOperation = "destination-over";
        c.globalAlpha = 1;
        bloom(c, HIGH.x, HIGH.foot - 130, 250, 210, EMBER, 0.22);
      },
    },
  },
};
