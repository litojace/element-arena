import { fabric } from "../../fabric";
import type { Porcelain } from "../../vestment/porcelain";

/** Prism Reliquary: white ware under a clear sky glaze, and its silks. */
export const WARE: Porcelain = {
  white: "#fbfdff",
  shade: "#c9d3ee",
  glaze: "#6cc3ec",
  pool: "#3a5cb4",
  light: "#d8fbff",
};
export const INK = "#343a72";
export const VEIL = fabric("silk", "#f4f6ff", {
    light: "#ffffff",
    deep: "#93a0d2",
  }),
  TWILIGHT = fabric("silk", "#5a74cf", { light: "#b3cbff", deep: "#26357f" });
