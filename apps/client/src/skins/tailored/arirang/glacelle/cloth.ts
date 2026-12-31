import { fabric } from "../../fabric";

/** Glacelle's outline in this skin. */
export const INK = "#110d04";
/** The new year's jacket: undyed silk between its colored sleeves. */
export const CREAM = fabric("silk", "#fbf3df", {
    light: "#ffffff",
    deep: "#b9a07c",
  }),
  PINK = fabric("silk", "#f0669c", { light: "#ffc4d8", deep: "#9c2660" }),
  /** The collar, the ribbons and the cap's lining. */
  RED = fabric("silk", "#d8323f", { light: "#ff9790", deep: "#7c1230" }),
  /** The winter cap. */
  NAVY = fabric("silk", "#33438c", { light: "#8fa6f0", deep: "#151c4c" });
/** The stripes of a child's sleeves (saekdong), from the end of one up. */
export const STRIPES = [
  "#3f6fd8",
  "#f7c843",
  "#e2414f",
  "#57b86a",
  "#f7a8c4",
  "#fff6e4",
] as const;
export const GOLD = { lit: "#fff2b0", base: "#f2c24c", deep: "#a06c17" };
export const FUR = { lit: "#ffffff", base: "#f4eee6", deep: "#b7a99c" };
export const SHADE = [112, 134] as const;
