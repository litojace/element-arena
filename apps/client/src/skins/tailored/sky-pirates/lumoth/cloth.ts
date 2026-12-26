import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** A lookout's stripes, sun-bleached canvas, red wool and a warm lamp. */
export const INK = "#7a6d1c";
export const JERSEY = fabric("cotton", "#fffaf0", {
    light: "#ffffff",
    deep: "#b9b4c8",
  }),
  CANVAS = fabric("cotton", "#4f7fb0", { light: "#bfe0f7", deep: "#234468" }),
  WOOL = fabric("cotton", "#dc4338", { light: "#ffa890", deep: "#861b22" }),
  SHOE = fabric("cotton", "#8a5a34", { light: "#dcb083", deep: "#46290f" });
export const STRIPE = "#2f5c94",
  FLAME = "#ffd65a",
  FLUFF = { ink: INK, base: "#fffaf0", shade: "#d9ceb4" };
export const PAW = { fur: FURS.lumoth, size: 0.94 };
