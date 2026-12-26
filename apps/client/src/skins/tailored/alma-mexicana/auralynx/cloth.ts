import { fabric } from "../../fabric";

/** Auralynx's outline in this skin. */
export const INK = "#4d1219";
/** The charro suit: black wool, a bluish light on it so it keeps its folds. */
export const BLACK = fabric("cotton", "#2b2937", {
    light: "#6c6a88",
    deep: "#100d1c",
  }),
  FELT = fabric("cotton", "#2a2634", { light: "#676080", deep: "#0f0b19" }),
  WHITE = fabric("cotton", "#fbf6ec", { light: "#ffffff", deep: "#b9a8a4" }),
  /** The moño and the vihuela's strap. */
  RED = fabric("silk", "#d92638", { light: "#ff9a80", deep: "#7a0b22" }),
  /** Galoon round every edge, and the clasps' silver. */
  GOLD = fabric("silk", "#f0b942", { light: "#fff2b4", deep: "#8f5a14" }),
  SILVER = fabric("silk", "#d5dce8", { light: "#ffffff", deep: "#6a7288" });
/** How far down the head shades jacket and sleeves. */
export const SHADE = [112, 128] as const;
