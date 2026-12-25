/**
 * Tidelotl's shape, for the card that says what comes next (chapter 1's
 * last page): the game's own drawing of the boss (boss-redesign/tidelotl/)
 * as one dark, solid figure, its face only just there, so it is a promise
 * and not a picture. Its spots and pale belly must not show: they read as
 * the page's dots seen through it, and only an Echo is see-through.
 */
import { canvas2d } from "../../../../app/canvas2d";
import { css, type RGB } from "./brush";
import type { ScenerySet } from "./scene-picture";
import { drawStanding } from "./tidelotl-standing";

/** The sea where the light still reaches, and under it. */
const SHALLOW: RGB = [22, 88, 104];
const DEEP: RGB = [11, 44, 59];

/** How much of the drawing the water hides. */
const WATER = 0.92;

const W = 640,
  H = 456;
/** Where it stands, and its size over the battle's: it fills the picture. */
const PLACE = { cx: 309, cy: 384, k: 1.92 };
/** The figure is made this many times as big and brought down: solid, its
 *  edges would be steps. */
const FINER = 2;
/** Its pieces this much finer than the battle's, to be sharp at that size. */
const SHARPER = 2.4;

/** Its shade on the floor: the middle and half sizes. */
const SHADE = { x: 284, y: 388, rx: 165, ry: 56, dark: 0.45 };

/** Its feathery gills and thin tail are see-through: laid over each other,
 *  this many of it are solid but for their soft edges. */
const LAYERS = 6;

function sheet(what: string) {
  const canvas = document.createElement("canvas");
  canvas.width = W * FINER;
  canvas.height = H * FINER;
  return { canvas, c: canvas2d(canvas, `tidelotl-shape: ${what}`) };
}

/** The figure alone, with no gap or thin place in it. */
function solidFigure() {
  const figure = sheet("the figure"),
    solid = sheet("the figure, solid");
  figure.c.scale(FINER, FINER);
  drawStanding(figure.c, PLACE, SHARPER);
  for (let i = 0; i < LAYERS; i++) solid.c.drawImage(figure.canvas, 0, 0);
  return solid.canvas;
}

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
        c.imageSmoothingQuality = "high";
        c.drawImage(solidFigure(), 0, 0, W, H);
        // The sea's deep colour over its shape, from top to foot.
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
