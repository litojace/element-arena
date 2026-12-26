import { fabric } from "../../fabric";

/** A flyer's old hide, fleece, a white silk scarf, canvas blades. */
export const INK = "#0d0d14";
export const HIDE = fabric("cotton", "#8c5230", {
    light: "#dba070",
    deep: "#43210f",
  }),
  SILK = fabric("silk", "#fdfaf0", { light: "#ffffff", deep: "#a9a9c4" }),
  CANVAS = fabric("hemp", "#f3dfb0", { light: "#fffbea", deep: "#a98245" }),
  RED = fabric("cotton", "#c93a34", { light: "#ff9d88", deep: "#701419" });
export const FLEECE = { ink: INK, base: "#fff6e2", shade: "#d3b993" };
export const LENS = { lit: "#f3feff", mid: "#8fdcf5", deep: "#3b86c9" };
