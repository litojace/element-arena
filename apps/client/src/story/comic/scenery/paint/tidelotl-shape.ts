/**
 * Tidelotl's shape, for the card that says what comes next (chapter 1's
 * last page): the game's own drawing of the boss (boss-tidelotl.ts) seen
 * through deep water, its face only just there, so it is a promise and not
 * a picture.
 */
import { drawTidelotlStill } from "../../../../boss-tidelotl";
import { css, type RGB } from "./brush";
import type { ScenerySet } from "./scene-picture";

/** The sea where the light still reaches, and under it. */
const SHALLOW: RGB = [31, 116, 134];
const DEEP: RGB = [15, 58, 76];

/** How much of the drawing the water hides. */
const WATER = 0.8;

/**
 * Where its legs meet its belly, in the briefing picture's units: the
 * drawing leaves a gap there, too small to see at its own size.
 */
const HIPS = [
  [71.5, 141],
  [109, 148],
  [158, 146],
] as const;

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
        c.globalCompositeOperation = "destination-over";
        c.fillStyle = css(SHALLOW);
        for (const [x, y] of HIPS) {
          c.beginPath();
          c.ellipse(x * SCALE, y * SCALE, 21, 19, 0, 0, Math.PI * 2);
          c.fill();
        }
        // The sea's deep colour over its shape, from top to foot.
        c.globalCompositeOperation = "source-atop";
        c.globalAlpha = WATER;
        const sea = c.createLinearGradient(0, 0, 0, 190 * SCALE);
        sea.addColorStop(0, css(SHALLOW));
        sea.addColorStop(1, css(DEEP));
        c.fillStyle = sea;
        c.fillRect(0, 0, 230 * SCALE, 190 * SCALE);
      },
    },
  },
};
