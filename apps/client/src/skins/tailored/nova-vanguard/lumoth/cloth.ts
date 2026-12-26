import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** A lamp keeper's deep teal, cream wool, and the lamp's own light. */
export const INK = "#4d430b";
export const TEAL = fabric("cotton", "#2c6a68", {
    light: "#8ccfc2",
    deep: "#12332f",
  }),
  CREAM = fabric("cotton", "#fbf2da", { light: "#ffffff", deep: "#b8a27c" });
export const LAMP = "#ffe778",
  CHANNEL = "#16382f",
  BRASS = { lit: "#fff2b8", mid: "#e9b13c", deep: "#8e6215" };
export const PAW = { fur: FURS.lumoth };
