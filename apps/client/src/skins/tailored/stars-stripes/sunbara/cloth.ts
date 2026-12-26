import { fabric } from "../../fabric";

/** Sunbara's outline in this skin. */
export const INK = "#0f1434";
export const NAVY = fabric("cotton", "#263f8f", {
    light: "#86a4f5",
    deep: "#101d52",
  }),
  WHITE = fabric("cotton", "#fff9ee", { light: "#ffffff", deep: "#b7a8c0" }),
  RED = fabric("silk", "#dc2f45", { light: "#ff9a8c", deep: "#7c0f27" });
export const GOLD = "#ffc53a";
/** How far down the head shades jacket and sleeves. */
export const SHADE = [114, 132] as const;
