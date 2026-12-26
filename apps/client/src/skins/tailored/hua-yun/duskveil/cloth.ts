import { fabric } from "../../fabric";

/** Duskveil's outline in this skin (hua-art.ts), and its small pale hand. */
export const INK = "#120c03";
export const PAW = {
  lit: "#f4fbfa",
  mid: "#d3e2e2",
  deep: "#b4c8ca",
  ink: INK,
};
/** The puppeteer's plain gown, and its lining turned back at the cuffs. */
export const INDIGO = fabric("cotton", "#33508f", {
    light: "#8fb0ea",
    deep: "#141f47",
  }),
  CREAM = fabric("cotton", "#f3e6cb", { light: "#fffaf0", deep: "#a78d62" }),
  /** The hood: cloth the color of lamplight on a paper screen. */
  AMBER = fabric("cotton", "#dc9a34", { light: "#ffe0a0", deep: "#7d4610" });
export const RED = "#cf3a2c",
  BRASS = { lit: "#ffe9a6", base: "#d9a33a", deep: "#7e4f12" },
  WOOD = { base: "#7c4a26", lit: "#d29a5c" };
export const SHADE = [116, 140] as const;
