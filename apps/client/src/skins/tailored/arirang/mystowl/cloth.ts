import { fabric } from "../../fabric";

/** Mystowl's outline in this skin. */
export const INK = "#0f0e06";
/** The scholar's long coat: ramie dyed the pale green of jade. */
export const JADE = fabric("silk", "#bfe6d6", {
    light: "#f4fffa",
    deep: "#5d9a8c",
  }),
  /** The jacket under it, and the collar's edge. */
  WHITE = fabric("silk", "#f8f8f2", { light: "#ffffff", deep: "#a3b3ab" });
/** The thin cord round the chest, and its tassels. */
export const CORD = { lit: "#7fa6ee", base: "#2f55b4", deep: "#152a68" };
export const AMBER = "#f2a531";
export const SHADE = [112, 134] as const;
export const HEAD = "#c9bb45";
