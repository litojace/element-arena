import { fabric } from "../../fabric";
import type { Porcelain } from "../../vestment/porcelain";
import type { Mitt } from "../../vestment/held";

/** Mended Mountain: warm ivory ware under a moss glaze, as in an old scroll. */
export const WARE: Porcelain = {
  white: "#fffaf0",
  shade: "#dccbb0",
  glaze: "#93bb58",
  pool: "#47692a",
  light: "#f4ffc9",
};
export const INK = "#4a2f18";
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#f9f2e5", mid: "#eee1ce", deep: "#c2b3a0", ink: "#46301c" },
  claws: "#9a8975",
};
export const IVORY = fabric("silk", "#fbf1df", {
    light: "#ffffff",
    deep: "#b99b70",
  }),
  MOSS = fabric("silk", "#7fa84a", { light: "#dff0ac", deep: "#36501c" });
