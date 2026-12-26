import { fabric } from "../../fabric";

/** Tidefin's outline in this skin, and its paws, for the one drawn anew. */
export const INK = "#060a0e";
export const PAW = {
  lit: "#f0d9c0",
  mid: "#d9bd9d",
  deep: "#9a7f66",
  ink: INK,
};
/** The diving jacket and the head cloth: bleached cotton. */
export const WHITE = fabric("cotton", "#f8f6ee", {
    light: "#ffffff",
    deep: "#9da3ac",
  }),
  /** The diving suit: cotton dyed black, washed by the sea to a warm gray. */
  SUIT = fabric("cotton", "#3b3a4c", { light: "#8d8aa8", deep: "#15141f" });
export const SHADE = [110, 130] as const;
