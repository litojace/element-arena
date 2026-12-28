/**
 * Crabalot's shape (its files keep the old name), for the card that says what
 * comes next (chapter 1's last page): the game's own 2.0 drawing of the boss
 * as one dark, solid figure, its face only just there, so it is a promise
 * and not a picture. Only an Echo is see-through.
 */
import { drawKeeper } from "../../../stickers/paint/keeper-figure";
import { css, type RGB } from "./brush";
import type { ScenerySet } from "./scene-picture";

/** The sea where the light still reaches, and under it. */
const SHALLOW: RGB = [22, 88, 104];
const DEEP: RGB = [11, 44, 59];

/** How much of the drawing the water hides. */
const WATER = 0.92;

const W = 640,
  H = 456;
/** Where it stands, and its size over the battle's: it fills the picture. */
const PLACE = { x: 338, y: 386, scale: 1.84 };

/** Its shade on the floor: the middle and half sizes. */
const SHADE = { x: 322, y: 412, rx: 236, ry: 34, dark: 0.5 };

function paintShade(c: CanvasRenderingContext2D) {
  const { x, y, rx, ry, dark } = SHADE;
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const soft = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  soft.addColorStop(0, css(DEEP, dark));
  soft.addColorStop(0.7, css(DEEP, dark * 0.75));
  soft.addColorStop(1, css(DEEP, 0));
  c.fillStyle = soft;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

export const TIDELOTL_SHAPE_SET: ScenerySet = {
  id: "tidelotl-shape",
  pictures: {
    "tidelotl-shape": {
      w: W,
      h: H,
      paint(c) {
        // Head on: the towers and both claws stand clear of each other.
        drawKeeper(c, { id: "tidewyrm", pose: {}, facing: 0 }, PLACE);
        // The sea's deep color over its shape, from top to foot.
        c.globalCompositeOperation = "source-atop";
        c.globalAlpha = WATER;
        const sea = c.createLinearGradient(0, 0, 0, H);
        sea.addColorStop(0, css(SHALLOW));
        sea.addColorStop(1, css(DEEP));
        c.fillStyle = sea;
        c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = "destination-over";
        c.globalAlpha = 1;
        paintShade(c);
      },
    },
  },
};
