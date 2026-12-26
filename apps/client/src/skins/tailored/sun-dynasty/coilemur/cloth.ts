import { fabric } from "../../fabric";

/** Coilemur's outline in this skin (sun-art.ts), and its paws. */
export const INK = "#110704";
export const PAW = {
  lit: "#f0d8c8",
  mid: "#d67c5c",
  deep: "#9c4426",
  ink: INK,
};
export const SAND = fabric("cotton", "#fbe6bd", {
    light: "#fffaf0",
    deep: "#bb9058",
  }),
  TEAL = fabric("silk", "#2fbfb4", { light: "#b4fff0", deep: "#0f5f6a" });
export const STRIPE = "#d9582c";
/** The turban's soft cotton. */
export const COTTON = {
  ...fabric("cotton", "#fdeed0", { light: "#ffffff", deep: "#c9a670" }),
  /** The line between two turns. */
  ink: "#8a6434",
};
export const CLAY = { lit: "#ffc79c", base: "#d07a4a", deep: "#7c3a1c" };
