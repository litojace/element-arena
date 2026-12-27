import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** Garden canvas, washed linen, a leaf-green scarf, and one red flower. */
export const INK = "#33470a";
export const CANVAS = fabric("hemp", "#b98a4e", {
    light: "#f6d79c",
    deep: "#684317",
  }),
  LINEN = fabric("cotton", "#fff8e6", { light: "#ffffff", deep: "#bfb089" }),
  SCARF = fabric("cotton", "#1f8a5b", { light: "#96e8b4", deep: "#0c4430" });
export const VINE = { lit: "#c8f58a", mid: "#4fae4a", deep: "#1f6a34" },
  PETAL = { lit: "#ffc0cc", mid: "#ff4f7a", deep: "#b01a4c" },
  ROPE = { lit: "#fff0c8", mid: "#dcb877", deep: "#94692f" };
export const PAW = { fur: FURS.pangrove, claws: "#fbf1d6" };
