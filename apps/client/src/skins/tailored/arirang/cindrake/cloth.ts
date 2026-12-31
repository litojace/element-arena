import { fabric } from "../../fabric";

/** Cindrake's outline in this skin. */
export const INK = "#522a5f";
export const SHADE = [112, 134] as const;
/** The coat: heavy silk. */
export const CRIMSON = fabric("silk", "#c2283a", {
    light: "#ff8f7e",
    deep: "#6a0f26",
  }),
  /** The collar, the cuffs and the robe under it. */
  JADE = fabric("silk", "#2f9d86", { light: "#9ff0d4", deep: "#125148" }),
  WHITE = fabric("cotton", "#f8f2e6", { light: "#ffffff", deep: "#a99aa8" });
export const GOLD = { lit: "#fff6b8", base: "#f3bf3a", deep: "#98611a" };
