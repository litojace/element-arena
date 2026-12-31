import { fabric } from "../../fabric";

/** Duskveil's outline in this skin. */
export const INK = "#040e11";
export const SHADE = [112, 134] as const;
/** The rough vest: ramie dyed with persimmon juice. */
export const PERSIMMON = fabric("hemp", "#d98a34", {
    light: "#ffd08a",
    deep: "#74380f",
  }),
  /** The sleeves: the same cloth before its dye. */
  RAMIE = fabric("hemp", "#e9d9b4", { light: "#fffbe8", deep: "#8f7a54" }),
  /** Its robe, in its own blue. */
  BLUE = fabric("cotton", "#2391b8", { light: "#86dcf2", deep: "#0d3f57" });
/** What it is mended with. */
export const PATCHES = {
  red: { base: "#c9503e", thread: "#ffe2b8" },
  green: { base: "#5f8f4a", thread: "#f2f3c4" },
  straw: { base: "#e6bd5c", thread: "#7d4f1a" },
} as const;
export const WOOD = { base: "#6b4a2c", lit: "#c79a62" };
