import { fabric } from "../../fabric";

/** Duskveil's outline in this skin. */
export const INK = "#0f0a20";
/** The gauze (the): near black, with a cool shine where it turns. */
export const GAUZE = fabric("silk", "#2b2450", {
    light: "#8a7fc4",
    deep: "#120c28",
  }),
  /** The white tunic that shows through it and past its edges. */
  WHITE = fabric("cotton", "#eceaf6", { light: "#ffffff", deep: "#8f88b4" });
export const GOLD = "#f2c14e";
/** How much of the white shows through one layer of the gauze (0 to 1). */
export const SHEER = 0.24;
/** How far down the hood shades the gown. */
export const SHADE = [112, 132] as const;
