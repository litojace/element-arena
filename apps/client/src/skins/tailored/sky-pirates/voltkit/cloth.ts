import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** Storm navy, a sail-cream waistcoat, wet leather, and the light in a cloud. */
export const INK = "#1b2340";
export const NAVY = fabric("cotton", "#2c3f78", {
    light: "#8aa4e4",
    deep: "#131c40",
  }),
  LINING = fabric("silk", "#5d86c4", { light: "#cfe6ff", deep: "#2b467e" }),
  CREAM = fabric("cotton", "#f6ecd6", { light: "#ffffff", deep: "#ad9c84" }),
  LEATHER = fabric("cotton", "#6d4630", { light: "#c99770", deep: "#2f1b18" }),
  FELT = fabric("cotton", "#2a3152", { light: "#7d8cc0", deep: "#12162e" });
export const BOLT = "#7ff0ff";
export const PAW = { fur: FURS.voltkit };
