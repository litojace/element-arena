import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** Thick navy wool, yellow oilskin, sand in canvas. */
export const INK = "#0d1810";
export const NAVY = fabric("cotton", "#2f4470", {
    light: "#93aede",
    deep: "#141f3c",
  }),
  OILSKIN = fabric("silk", "#ffc93c", { light: "#fff5bd", deep: "#b97512" }),
  KNIT = fabric("cotton", "#f7efdc", { light: "#ffffff", deep: "#b0a184" }),
  SACK = fabric("hemp", "#d9b67e", { light: "#fbe9c0", deep: "#82592a" }),
  HIDE = fabric("cotton", "#8a5230", { light: "#dba472", deep: "#43230f" });
export const ROPE = { lit: "#fff0c8", mid: "#dcb877", deep: "#94692f" };
export const PAW = { fur: FURS.wombolder };
