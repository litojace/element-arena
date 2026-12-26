import { fabric } from "../../fabric";

/** Pangrove's outline in this skin (sun-art.ts), and its paws. */
export const INK = "#0d2909";
export const PAW = {
  lit: "#d3e1bd",
  mid: "#53d838",
  deep: "#2c8a24",
  ink: INK,
};
/** Palm leaf, dried and plaited. */
export const STRAW = fabric("cotton", "#e4b45c", {
    light: "#fff0ba",
    deep: "#9a6420",
  }),
  LEAF = fabric("silk", "#1f8a58", { light: "#8fe8a8", deep: "#0a4430" });
export const DATE = { lit: "#ff9a5c", base: "#b8401c", deep: "#5e1a10" };
