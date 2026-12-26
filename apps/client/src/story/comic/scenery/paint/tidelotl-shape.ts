/**
 * Tidelotl's shape, for the card that says what comes next (chapter 1's
 * last page): the game's own drawing of the boss (boss-tidelotl.ts) as one
 * dark, solid figure, its face only just there, so it is a promise and not
 * a picture. Its spots and pale belly must not show: they read as the
 * page's dots seen through it, and only an Echo is see-through.
 */
import { drawTidelotlStill } from "../../../../boss-tidelotl";
import { css, type RGB } from "./brush";
import type { ScenerySet } from "./scene-picture";

/** The sea where the light still reaches, and under it. */
const SHALLOW: RGB = [22, 88, 104];
const DEEP: RGB = [11, 44, 59];

/** How much of the drawing the water hides. */
const WATER = 0.92;

/**
 * Its hips and ankles, in the briefing picture's units, each an ellipse's
 * middle and half sizes: the drawing leaves gaps at them, too small to see
 * at its own size, and the page must not show through.
 */
const JOINTS = [
  [72.5, 138.5, 9.2, 8.2],
  [109, 148, 8.75, 8],
  [158, 146, 8.75, 8],
  [72.3, 144.6, 9, 4.4],
  [109.2, 154.2, 9.6, 4.8],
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
        for (const [x, y, rx, ry] of JOINTS) {
          c.beginPath();
          c.ellipse(
            x * SCALE,
            y * SCALE,
            rx * SCALE,
            ry * SCALE,
            0,
            0,
            Math.PI * 2,
          );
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
