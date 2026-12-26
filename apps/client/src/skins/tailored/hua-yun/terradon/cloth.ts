import { fabric } from "../../fabric";

/** Terradon's outline in this skin (hua-art.ts), and its paws. */
export const INK = "#060f0b";
export const PAW = {
  lit: "#7fa583",
  mid: "#2e7a5d",
  deep: "#245e48",
  ink: INK,
};
/** Fired clay, and what is left of the paint: a faded red, a faded green. */
export const CLAY = fabric("cotton", "#c07a4c", {
    light: "#f0bd8c",
    deep: "#6e3520",
  }),
  ROBE = fabric("cotton", "#e2bd8e", { light: "#fbe6c4", deep: "#94603a" }),
  RED = fabric("cotton", "#b8412f", { light: "#ec8a66", deep: "#651a18" });
export const VERDIGRIS = "#5fae94",
  STUD = "#fbe3bb";
