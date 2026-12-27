/**
 * Inkpurr's shape, for the card that says what comes next (chapter 2's last
 * page): the game's own 2.0 drawing of the boss, in the dark its lanterns
 * left, its eyes only just there. It floats, so it has a plain soft shadow
 * here: its ink puddle's uneven rim, all one dark, read as a shadow cut off
 * at one side.
 */
import { drawKeeper } from "../../../stickers/paint/keeper-figure";
import { css, type RGB } from "./brush";
import { RUNNING_INK } from "./running-ink";
import type { ScenerySet } from "./scene-picture";

/** Its roster violet (#9c7bff) in the dark, and the dark under it. */
const DUSK: RGB = [92, 70, 160];
const DARK: RGB = [38, 28, 74];
/** How much of the drawing the dark hides. */
const NIGHT = 0.84;

const SIZE = { w: 552, h: 456 } as const;

/** The floor's line under it, and its shadow there, as wide as its body. */
const FLOOR = 424;
const SHADOW = { rx: 118, ry: 25, alpha: 0.62 } as const;
/** One whole soft ellipse, dark in its middle. */
function paintShadow(c: CanvasRenderingContext2D) {
  const fade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  fade.addColorStop(0, css(DARK, SHADOW.alpha));
  fade.addColorStop(0.55, css(DARK, SHADOW.alpha * 0.8));
  fade.addColorStop(1, css(DARK, 0));
  c.save();
  c.translate(SIZE.w / 2, FLOOR);
  c.scale(SHADOW.rx, SHADOW.ry);
  c.fillStyle = fade;
  c.beginPath();
  c.arc(0, 0, 1, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

export const INKPURR_SHAPE_SET: ScenerySet = {
  id: "inkpurr-shape",
  pictures: {
    "inkpurr-shape": {
      ...SIZE,
      paint(c) {
        // At ease, three-quarter on, as in its briefing.
        drawKeeper(
          c,
          { id: "gloomshade", pose: {}, facing: 1 },
          { x: SIZE.w / 2, y: FLOOR, scale: 2.4, without: RUNNING_INK },
        );
        c.globalCompositeOperation = "source-atop";
        c.globalAlpha = NIGHT;
        const dark = c.createLinearGradient(0, 0, 0, SIZE.h);
        dark.addColorStop(0, css(DUSK));
        dark.addColorStop(1, css(DARK));
        c.fillStyle = dark;
        c.fillRect(0, 0, SIZE.w, SIZE.h);
        c.globalCompositeOperation = "destination-over";
        c.globalAlpha = 1;
        // The drawing's pieces meet with a hair of light between them: a copy
        // a pixel lower, behind it, closes that.
        c.drawImage(c.canvas, 0, 1);
        paintShadow(c);
      },
    },
  },
};
