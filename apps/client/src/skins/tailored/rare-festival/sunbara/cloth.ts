import { fabric } from "../../fabric";

/** Sunbara's outline in this skin, and how far down its head shades a robe. */
export const INK = "#4a2e18";
export const SHADE = [112, 132] as const;
/** Terry cloth: the robe, its cream collar, and the towel's stripes. */
export const TERRY = fabric("cotton", "#f6a9b4", {
    light: "#ffe0e2",
    deep: "#b05e72",
  }),
  CREAM = fabric("cotton", "#fff6e6", { light: "#ffffff", deep: "#ceb193" });
export const STRIPE = "#5fb8c8";
