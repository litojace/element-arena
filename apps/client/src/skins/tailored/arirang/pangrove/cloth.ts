import { fabric } from "../../fabric";

/** Pangrove's outline in this skin. */
export const INK = "#061018";
export const SHADE = [110, 132] as const;
/** The coat: ramie dyed the color of a house's clay walls. */
export const CLAY = fabric("cotton", "#ecc88e", {
    light: "#fff6dc",
    deep: "#a06c3c",
  }),
  /** The collar and cuffs: dark as its posts and beams. */
  BEAM = fabric("cotton", "#7c4a2a", { light: "#d79a62", deep: "#3c2012" }),
  WHITE = fabric("cotton", "#f6f1e6", { light: "#ffffff", deep: "#94a3b4" });
