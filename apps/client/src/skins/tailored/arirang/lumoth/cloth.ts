import { fabric } from "../../fabric";

/** Lumoth's outline in this skin. */
export const INK = "#100605";
/** The short jacket: silk the green of jade. */
export const JADE = fabric("silk", "#7fd3b6", {
    light: "#e2fff2",
    deep: "#2f8570",
  }),
  /** The skirt. */
  BLUE = fabric("silk", "#2b55b0", { light: "#8fb6ff", deep: "#13265e" }),
  /** The collar, the ribbons and the ends of the sleeves. */
  RED = fabric("silk", "#d93a4c", { light: "#ff9aa0", deep: "#7e1436" });
export const GOLD = { lit: "#fff2b0", base: "#f2c24c", deep: "#a06c17" };
export const SHADE = [112, 134] as const;
