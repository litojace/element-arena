import { fabric } from "../../fabric";

/** Auralynx's outline in this skin (hua-art.ts), and its paws. */
export const INK = "#101104";
export const PAW = {
  lit: "#cdd25e",
  mid: "#d8da2a",
  deep: "#a4a620",
  ink: INK,
};
/** Practice clothes of white silk, turned back in ink at collar and cuffs. */
export const SILK = fabric("silk", "#f3f1ea", {
    light: "#ffffff",
    deep: "#8f94ac",
  }),
  BLACK = fabric("silk", "#2c2d38", { light: "#8a8fa8", deep: "#0c0d14" }),
  RED = fabric("silk", "#d8302b", { light: "#ff7a5c", deep: "#7c101c" });
export const JADE = {
    lit: "#d6ffe4",
    base: "#5cc48c",
    deep: "#1f7a55",
  },
  GOLD = "#f1c04c",
  BAMBOO = "#e9cf94";
