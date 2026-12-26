import { fabric } from "../../fabric";

/** Coilemur's outline in this skin (wa-art.ts). */
export const INK = "#17321b";
/** The haori: silk, the green of new bamboo. */
export const BAMBOO = fabric("silk", "#3f9a55", {
    light: "#b4f0a4",
    deep: "#14502f",
  }),
  /** The kimono under it. */
  CREAM = fabric("cotton", "#f6ecd2", { light: "#fffdf4", deep: "#ab9468" }),
  /** The hakama's silk, and the stripes woven in it. */
  ASH = fabric("silk", "#a9adc0", { light: "#f4f6ff", deep: "#4c5070" }),
  /** The cap. */
  PLUM = fabric("silk", "#3b3258", { light: "#9d8fd0", deep: "#191430" });
export const STRIPE = "#3a3a58";
export const SHADE = [112, 134] as const;
