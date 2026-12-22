import { sewn, type SleeveCut } from "./plush/sleeve";
import type { Kit } from "./plush/soft";
import type { RedesignView, Sleeve } from "./registry";

/**
 * A costume's sleeve on Duskveil: its own robe's wide one, dyed in the
 * costume's cloth and a stitch larger, whatever the collection's cut.
 */
const cut = (left: number): SleeveCut => {
  const at = (d: string) =>
    d.replace(
      /(-?[\d.]+) (-?[\d.]+)/g,
      (_, x, y) => `${+(Number(x) - left).toFixed(1)} ${y}`,
    );
  const edge =
    "M118 118Q139 122.6 147.2 137.4Q151.6 146 151.6 153Q142 159.6 127.8 155.4Q126 143.6 114 134.6";
  return {
    cloth: `${at(edge)}Z`,
    edge: at(edge),
    cuff: at(
      "M127.2 148.8Q140 153.6 150.6 146.4Q153 150.4 153 153.8Q142 161 127.2 157Q126 152.6 127.2 148.8Z",
    ),
    // Written about the shoulder's own line: only the start moves.
    folds: `M${144 - left} 137q-4.6 1.4 -6.4 5.4M${140 - left} 133q-3.4 1 -4.8 3.6`,
    light: [0, 118, 0, 158],
  };
};
const FRONT = cut(0);
/** In profile the near sleeve hangs further forward. */
const NEAR = cut(21);

/** What a costume draws over Duskveil's resting arms, by layer. */
export const duskveilSleeves = (k: Kit, dir: RedesignView, sleeve: Sleeve) =>
  dir === "left"
    ? { armL: "", armR: sewn(k, sleeve, NEAR, "dressN") }
    : {
        armL: sewn(k, sleeve, FRONT, "dressL", true),
        armR: sewn(k, sleeve, FRONT, "dressR"),
      };
