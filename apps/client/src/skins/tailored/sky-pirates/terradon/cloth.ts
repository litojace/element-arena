import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** Slate wool, a captain's white, oxblood hide and the iron of a hull. */
export const INK = "#0d1116";
export const SLATE = fabric("cotton", "#3f4c66", {
    light: "#9fb2d4",
    deep: "#1a2133",
  }),
  WHITE = fabric("cotton", "#fbfaf4", { light: "#ffffff", deep: "#a3a9ba" }),
  OXBLOOD = fabric("cotton", "#8e3233", { light: "#e79a88", deep: "#471418" }),
  VISOR = fabric("silk", "#23262f", { light: "#8a93a8", deep: "#0c0e13" });
export const IRON = { lit: "#dfe7ee", mid: "#8593a2", deep: "#454f5c" };
export const PAW = { fur: FURS.terradon };
