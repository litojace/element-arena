/**
 * Inkpurr's shape, for the card that says what comes next (chapter 2's last
 * page): the game's own drawing of the boss (boss-inkpurr.ts) in the dark
 * its lanterns left, its eyes only just there. It floats, so it has a plain
 * soft shadow here: its ink puddle's uneven rim, all one dark, read as a
 * shadow cut off at one side.
 */
import { buildInkPieces } from "../../../../boss-inkpurr-paint";
import {
  drawPlacements,
  inkPlacements,
  inkPose,
  type InkAtlas,
} from "../../../../boss-inkpurr";
import { css, type RGB } from "./brush";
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
/** What of the game's drawing is ink on the floor, or falling to it. */
const LOOSE_INK = new Set(["puddle", "drips"]);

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

/** It stands at ease, three-quarter on, as in its briefing. */
const STANDING = {
  clock: 0,
  phase: 1,
  reduced: true,
  windup: 0,
  castAge: 99,
  stagger: false,
  exposed: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
  roarAge: 99,
  flicker: false,
} as const;

export const INKPURR_SHAPE_SET: ScenerySet = {
  id: "inkpurr-shape",
  pictures: {
    "inkpurr-shape": {
      ...SIZE,
      paint(c) {
        const placements = inkPlacements(inkPose(STANDING), {
          facing: 1,
          phase: 1,
          clock: 0,
        }).placements.filter(({ key }) => !LOOSE_INK.has(key));
        const pieces = buildInkPieces(new Set(placements.map((p) => p.piece)));
        drawPlacements(
          c,
          pieces as InkAtlas,
          placements,
          SIZE.w / 2,
          FLOOR,
          2.4,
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
