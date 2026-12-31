import { fabric } from "../../fabric";

/** Astrabun's outline in this skin. */
export const INK = "#060f07";
/** The court jacket: silk the green of jade. */
export const JADE = fabric("silk", "#3fae7c", {
    light: "#b8f2cf",
    deep: "#17603f",
  }),
  /** The full skirt, and the ribbons. */
  CRIMSON = fabric("silk", "#d93a48", { light: "#ff9c94", deep: "#7e1530" }),
  WHITE = fabric("silk", "#fbf7f1", { light: "#ffffff", deep: "#b3a9a4" });
export const GOLD = { lit: "#fff2b0", base: "#f2c24c", deep: "#a06c17" };
export const SHADE = [112, 134] as const;
/** As white as the paw on the mallet, which an ultimate closes (mallet.ts). */
export const PAW = {
  lit: "#fffdff",
  mid: "#eef7ee",
  deep: "#b4d8bb",
  ink: INK,
};
