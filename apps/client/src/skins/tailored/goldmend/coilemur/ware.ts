import { fabric } from "../../fabric";
import type { Porcelain } from "../../vestment/porcelain";

/** Arcglaze: white ware under a butter-yellow glaze, and storm-gray silk. */
export const WARE: Porcelain = {
  white: "#fffdf4",
  shade: "#dcd8dc",
  glaze: "#ffd34a",
  pool: "#b87a1c",
  light: "#fff3b0",
};
export const INK = "#3c3558";
export const CLOUD = fabric("silk", "#f7f4fa", {
    light: "#ffffff",
    deep: "#a49fbd",
  }),
  STORM = fabric("silk", "#8785ac", { light: "#cfcdea", deep: "#433f69" });
