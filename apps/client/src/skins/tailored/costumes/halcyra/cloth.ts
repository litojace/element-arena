import { fabric } from "../../fabric";

/** Halcyra's outline in this skin. */
export const INK = "#110806";
/** The dress, the brown of old bronze. */
export const BRONZE = fabric("silk", "#8a5526", {
    light: "#e6b06a",
    deep: "#3a1e0e",
  }),
  /** The sash: the green that bronze takes in the ground. */
  PATINA = fabric("cotton", "#3f9a86", { light: "#a8ecd0", deep: "#15463f" });
/** What is drawn on the cloth, as if cast in it. */
export const GOLD = "#ffd36a";
/** How far down the head shades it. */
export const SHADE = [112, 132] as const;
