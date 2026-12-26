import { tonesOf } from "../../../../champion-redesign/plush/halcyra";
import { fabric } from "../../fabric";

/** Halcyra's outline in this skin (sun-art.ts). */
export const INK = "#111f24";
/** Its colors in this skin, for the wings drawn anew. */
export const FEATHERS = tonesOf({
  light: "#d9c7b1",
  mid: "#72b0c9",
  dark: INK,
  glow: "#c9f4ff",
  accent: "#c9e6f0",
});
/** The herald's coat: lapis blue, in rows like a bird's breast. */
export const PLUMES = fabric("silk", "#2450b8", {
  light: "#8fb8ff",
  deep: "#0f2460",
});
