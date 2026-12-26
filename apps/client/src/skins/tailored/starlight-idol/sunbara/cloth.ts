import { fabric } from "../../fabric";

export const INK = "#2c4a18";
export const SUN = fabric("cotton", "#ffd84a", {
    light: "#fff6b8",
    deep: "#bf7a1a",
  }),
  WHITE = fabric("cotton", "#fffdf6", { light: "#ffffff", deep: "#b9b48e" });
export const BROWN = "#7a4320",
  LEAF = "#58a83f",
  HEART = "#ff4f8a";
/** How far down the head shades it. */
export const SHADE = [112, 134] as const;
