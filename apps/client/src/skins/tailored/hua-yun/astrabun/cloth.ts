import { fabric } from "../../fabric";

/** Astrabun's outline in this skin (hua-art.ts), and its paws. */
export const INK = "#110503";
export const PAW = {
  lit: "#fffaf4",
  mid: "#fbe4d8",
  deep: "#e8a893",
  ink: INK,
};
/** Its mallet's handle, as this skin paints it. */
export const HANDLE = { base: "#c8402e", ink: "#4a0f0c" };
/** The robe under the armor, as the clay toy is painted. */
export const RED = fabric("cotton", "#cc2f2b", {
    light: "#ff8a6e",
    deep: "#75121b",
  }),
  /** Gold paint on clay. */
  GILT = fabric("silk", "#eeb536", { light: "#fff0ae", deep: "#94591a" }),
  JADE = fabric("silk", "#2f9c86", { light: "#a5ecd0", deep: "#125047" }),
  WHITE = fabric("cotton", "#fff6e4", { light: "#ffffff", deep: "#bfa184" });
export const SHADE = [112, 132] as const;
