import { fabric } from "../../fabric";
import type { Porcelain } from "../../vestment/porcelain";

/** Inkglaze: white ware under a glaze of its own ink, never quite dry. */
export const WARE: Porcelain = {
  white: "#fffcf7",
  shade: "#d3cbe2",
  glaze: "#3d3276",
  pool: "#17103a",
  light: "#ff9fe4",
};
export const INK = "#2a1d4a";
export const PAPER = fabric("cotton", "#fbf5ec", {
    light: "#ffffff",
    deep: "#a79bc4",
  }),
  WET = fabric("silk", "#3a2f78", { light: "#8d7fe0", deep: "#150e36" });
/** Ink as it runs out: thick, thinned once, thinned twice. */
export const WASH = ["#1d1546", "#54489a", "#a79fd6"] as const;
