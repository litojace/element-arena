/**
 * Snoozaku's shape, for the card that says what comes next (chapter 3's
 * last page): the game's own drawing of the boss (boss-snoozaku-art.ts) in
 * its lilac dusk, its face only just there.
 */
import { paintSnoozakuPicture } from "../../../../boss-snoozaku-art";
import { css, hex } from "./brush";
import type { ScenerySet } from "./scene-picture";

/** Its roster lilac (#c9a3ff) at dusk, and the dark under it. */
const DUSK = hex("#8f6fc4");
const DARK = hex("#33265e");
/** How much of the drawing the dusk hides. */
const HIDES = 0.84;

const SIZE = { w: 552, h: 600 } as const;

export const SNOOZAKU_SHAPE_SET: ScenerySet = {
  id: "snoozaku-shape",
  pictures: {
    "snoozaku-shape": {
      ...SIZE,
      paint(c) {
        paintSnoozakuPicture(c, SIZE.w / 2 + 8, 566, 2);
        c.globalCompositeOperation = "source-atop";
        c.globalAlpha = HIDES;
        const dusk = c.createLinearGradient(0, 0, 0, SIZE.h);
        dusk.addColorStop(0, css(DUSK));
        dusk.addColorStop(1, css(DARK));
        c.fillStyle = dusk;
        c.fillRect(0, 0, SIZE.w, SIZE.h);
      },
    },
  },
};
