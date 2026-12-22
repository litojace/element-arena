/**
 * Tidelotl's shape, for the card that says what comes next (chapter 1's
 * last page): the game's own drawing of the boss (boss-tidelotl.ts), all in
 * one deep sea colour, so it is a promise and not a picture.
 */
import { drawTidelotlStill } from "../../../../boss-tidelotl";
import { css, type RGB } from "./brush";
import type { ScenerySet } from "./scene-picture";

/** The sea where the light still reaches, and under it. */
const SHALLOW: RGB = [31, 116, 134];
const DEEP: RGB = [15, 58, 76];

/** Times the briefing picture's size; its shape fills most of 360 × 300. */
const SCALE = 2.4;

export const TIDELOTL_SHAPE_SET: ScenerySet = {
  id: "tidelotl-shape",
  pictures: {
    "tidelotl-shape": {
      w: 230 * SCALE,
      h: 190 * SCALE,
      paint(c) {
        drawTidelotlStill(
          c,
          { cx: 114 * SCALE, cy: 156 * SCALE, k: 0.8 * SCALE },
          false,
          2,
        );
        // Only its shape stays, the sea's deep colour from top to foot.
        c.globalCompositeOperation = "source-in";
        const sea = c.createLinearGradient(0, 0, 0, 190 * SCALE);
        sea.addColorStop(0, css(SHALLOW));
        sea.addColorStop(1, css(DEEP));
        c.fillStyle = sea;
        c.fillRect(0, 0, 230 * SCALE, 190 * SCALE);
      },
    },
  },
};
