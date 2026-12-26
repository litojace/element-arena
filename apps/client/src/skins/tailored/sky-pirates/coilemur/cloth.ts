import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** A deckhand's cream and blue, brick canvas, a red band, hide and hemp. */
export const INK = "#4a4129";
export const CREAM = fabric("cotton", "#fffaf0", {
    light: "#ffffff",
    deep: "#b8b3bd",
  }),
  BRICK = fabric("cotton", "#b9572f", { light: "#f6b184", deep: "#62270f" }),
  RED = fabric("silk", "#d9322e", { light: "#ff9c86", deep: "#7e1119" }),
  HIDE = fabric("cotton", "#7b4d2a", { light: "#d3a171", deep: "#3d2410" });
export const STRIPE = "#3a6cb0",
  ROPE = { lit: "#fff0c8", mid: "#dcb877", deep: "#94692f" };
export const PAW = { fur: FURS.coilemur };
