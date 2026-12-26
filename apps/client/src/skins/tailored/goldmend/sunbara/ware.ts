import { fabric } from "../../fabric";
import type { Porcelain } from "../../vestment/porcelain";

/** Dawnglaze: white ware, a glaze as yellow as first light, and bath linen. */
export const WARE: Porcelain = {
  white: "#fffdf4",
  shade: "#e6dcc8",
  glaze: "#ffd873",
  pool: "#cf8420",
  light: "#fffdf0",
};
export const INK = "#4a2f1a";
export const LINEN = fabric("cotton", "#fff9ec", {
    light: "#ffffff",
    deep: "#c9b08c",
  }),
  /** The color of the clouds a minute before the sun. */
  ROSE = fabric("silk", "#f59a86", { light: "#ffd9c6", deep: "#a84a48" });
