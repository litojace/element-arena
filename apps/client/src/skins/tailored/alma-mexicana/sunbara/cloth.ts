import { fabric } from "../../fabric";

/** Sunbara's outline in this skin. */
export const INK = "#3f1a10";
/** The baker's jacket, its apron, and the kerchief at the neck. */
export const WHITE = fabric("cotton", "#fffaf0", {
    light: "#ffffff",
    deep: "#c09d95",
  }),
  APRON = fabric("cotton", "#f6dfb4", { light: "#fff6dd", deep: "#a8743f" }),
  RED = fabric("cotton", "#dc2f45", { light: "#ff9a8c", deep: "#7c0f27" }),
  /** The basket: split cane. */
  CANE = fabric("cotton", "#dc9f4c", { light: "#ffe2a0", deep: "#7f4617" });
export const PINK = "#f0558c",
  TEAL = "#1ba39b",
  GOLD = "#eba72c";
/** How far down the head shades jacket and sleeves. */
export const SHADE = [114, 132] as const;
