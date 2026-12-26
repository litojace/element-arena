import { tonesOf } from "../../../../champion-redesign/plush/halcyra";
import { fabric } from "../../fabric";

/** Halcyra's outline in this skin (hua-art.ts). */
export const INK = "#060e0b";
/** Its colors in this skin (hua-art.ts), for the wings drawn anew. */
export const FEATHERS = tonesOf({
  light: "#e9a2a6",
  mid: "#43b082",
  dark: "#060e0b",
  glow: "#c9f4ff",
  accent: "#7ccd9a",
});
/** The jacket: the green of new willow. */
export const WILLOW = fabric("silk", "#a5d65a", {
    light: "#efffc0",
    deep: "#47791f",
  }),
  CREAM = fabric("silk", "#fbf4dc", { light: "#ffffff", deep: "#b5a878" }),
  RIBBON = fabric("silk", "#e85a78", { light: "#ffc0cc", deep: "#8a2140" });
export const LEAF = "#4f9e3c",
  TWIG = "#8b7a3a";
export const SHADE = [112, 132] as const;
