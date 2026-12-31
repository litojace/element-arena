import { fabric } from "../../fabric";

/** Coilemur's outline in this skin. */
export const INK = "#0e0907";
/** The gown: brown silk, woven with round medallions. */
export const BROWN = fabric("silk", "#7c4426", {
    light: "#d99a5e",
    deep: "#3a1a12",
  }),
  /** The tunic and trousers under it. */
  IVORY = fabric("cotton", "#efe4cc", { light: "#fffaf0", deep: "#9c8462" }),
  /** The sash. */
  WINE = fabric("silk", "#a82336", { light: "#f07a72", deep: "#4f0c1e" });
/** What the weave shows lighter than the ground. */
export const FIGURE = "#e8b06c";
export const GOLD = "#f2c14e";
/** How far down the head shades gown and sleeves. */
export const SHADE = [112, 131] as const;
