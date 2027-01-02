/**
 * Medal Moods (docs/story-stickers.md): the pack an achievement milestone
 * gives. Four of the achievements' medals, each a mood of its own, told by
 * its face (medal-faces.ts) and by how its ribbon or twine hangs.
 */
import * as marks from "./marks";
import {
  goldMedal,
  ribbon,
  ring,
  starMedal,
  steelMedal,
  woodMedal,
} from "./medal-bodies";
import { happyTears, sheepish, smug, starstruck } from "./medal-faces";
import { glint } from "./props";
import type { StickerArt } from "./sticker-art";

/** One medal with its middle at (x, y), `scale` of its own size, leaning. */
const medal = (
  c: CanvasRenderingContext2D,
  { x, y, scale, lean }: { x: number; y: number; scale: number; lean: number },
  draw: () => void,
) =>
  marks.at(c, x, y, lean, () => {
    c.scale(scale, scale);
    draw();
  });

export const MEDAL_STICKER_ART: Record<string, StickerArt> = {
  "medal-smug": {
    draw(c) {
      medal(c, { x: 126, y: 138, scale: 0.92, lean: 0.06 }, () => {
        ribbon(c, -72, ["#fff0d2", "#c9a25c", "#e9a51f"]);
        goldMedal(c);
        ring(c, -78, "#f0ab22", "#fff6cf");
        smug(c, "#4d2503");
      });
      glint(c, 211, 56, 21);
      glint(c, 42, 62, 15);
    },
  },
  "medal-tears": {
    draw(c) {
      medal(c, { x: 128, y: 140, scale: 0.9, lean: -0.04 }, () => {
        ribbon(c, -74, ["#3d8fe0", "#1f5da6", "#cfe7ff"], -6);
        steelMedal(c);
        ring(c, -82, "#a9b8c9", "#ffffff");
        happyTears(c, "#0d2c55");
      });
      marks.drop(c, 42, 66, 15, -0.5);
      marks.drop(c, 214, 66, 15, 0.5);
    },
  },
  "medal-wow": {
    draw(c) {
      medal(c, { x: 128, y: 138, scale: 0.9, lean: 0 }, () => {
        ribbon(c, -70, ["#9a4fe8", "#5d259f", "#f0dcff"], 4);
        starMedal(c);
        ring(c, -84, "#c9bfe0", "#ffffff");
        starstruck(c, "#2f0f5c");
      });
    },
  },
  "medal-tried": {
    draw(c) {
      medal(c, { x: 128, y: 148, scale: 0.93, lean: -0.13 }, () => {
        woodMedal(c);
        sheepish(c, "#4a2710");
      });
    },
  },
};
