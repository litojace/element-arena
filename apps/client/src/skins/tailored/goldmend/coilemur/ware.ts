import { fabric } from "../../fabric";
import type { Porcelain } from "../../vestment/porcelain";
import type { Mitt } from "../../vestment/held";

/** Arcglaze: white ware under a butter-yellow glaze, and storm-gray silk. */
export const WARE: Porcelain = {
  white: "#fffdf4",
  shade: "#dcd8dc",
  glaze: "#ffd34a",
  pool: "#b87a1c",
  light: "#fff3b0",
};
export const INK = "#3c3558";
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#faf8f7", mid: "#e5e4eb", deep: "#b5b3bf", ink: "#2c2840" },
};
export const CLOUD = fabric("silk", "#f7f4fa", {
    light: "#ffffff",
    deep: "#a49fbd",
  }),
  STORM = fabric("silk", "#8785ac", { light: "#cfcdea", deep: "#433f69" });
