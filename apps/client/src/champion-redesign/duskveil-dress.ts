import { mirroredPath } from "./kit";
import { sewn, type SleeveCut } from "./plush/sleeve";
import type { Kit } from "./plush/soft";
import type { RedesignView, Sleeve } from "./registry";

/**
 * Duskveil's near sleeve in profile, from the front's right one: turned
 * round, so that the elbow hangs behind and the hand lies forward.
 */
export const nearSleeve = (d: string) =>
  mirroredPath(d).replace(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x, y) => `${+(Number(x) + 22).toFixed(1)} ${y}`,
  );

/**
 * A costume's sleeve on Duskveil: its own robe's wide one, dyed in the
 * costume's cloth and a stitch larger, whatever the collection's cut.
 */
const cut = (at: (d: string) => string, shoulder = ""): SleeveCut => {
  const edge =
    at(
      "M118 118Q139 122.6 147.2 137.4Q151.6 146 151.6 153Q142 159.6 127.8 155.4Q126 143.6 114 134.6",
    ) + at(shoulder);
  return {
    cloth: `${edge}Z`,
    edge,
    cuff: at(
      "M127.2 148.8Q140 153.6 150.6 146.4Q153 150.4 153 153.8Q142 161 127.2 157Q126 152.6 127.2 148.8Z",
    ),
    folds: at("M144 137Q139.4 138.4 137.6 142.4M140 133Q136.6 134 135.2 136.6"),
    light: [0, 118, 0, 158],
  };
};
const FRONT = cut((d) => d);
/** From the side the shoulder shows: a sleeve's line goes on over its back. */
export const nearShoulder = (y: number) =>
  `Q110.6 126 113.4 ${y + 2.6}Q115.4 ${y - 0.6} 118 ${y}`;
const NEAR = cut(nearSleeve, nearShoulder(118));

/** What a costume draws over Duskveil's resting arms, by layer. */
export const duskveilSleeves = (k: Kit, dir: RedesignView, sleeve: Sleeve) =>
  dir === "left"
    ? { armL: "", armR: sewn(k, sleeve, NEAR, "dressN") }
    : {
        armL: sewn(k, sleeve, FRONT, "dressL", true),
        armR: sewn(k, sleeve, FRONT, "dressR"),
      };
