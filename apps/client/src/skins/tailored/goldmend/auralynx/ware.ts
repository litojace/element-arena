import { fabric } from "../../fabric";
import type { Porcelain } from "../../vestment/porcelain";
import type { Mitt } from "../../vestment/held";

/** Prism Reliquary: white ware under a clear sky glaze, and its silks. */
export const WARE: Porcelain = {
  white: "#fbfdff",
  shade: "#c9d3ee",
  glaze: "#6cc3ec",
  pool: "#3a5cb4",
  light: "#d8fbff",
};
export const INK = "#343a72";
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#f3f5ff", mid: "#d9e1ff", deep: "#a9b1d4", ink: "#202a58" },
};
export const VEIL = fabric("silk", "#f4f6ff", {
    light: "#ffffff",
    deep: "#93a0d2",
  }),
  TWILIGHT = fabric("silk", "#5a74cf", { light: "#b3cbff", deep: "#26357f" });
