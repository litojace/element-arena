import { fabric } from "../../fabric";

/** Glacelle's outline in this skin (wa-art.ts). */
export const INK = "#733124";
/** The kimono: white crepe, in a snow country's blue shade. */
export const SNOW = fabric("cotton", "#f6f9fd", {
    light: "#ffffff",
    deep: "#93aed4",
  }),
  /** The obi and its bow: ice-blue brocade. */
  ICE = fabric("silk", "#7ab8e8", { light: "#e2f5ff", deep: "#2f68a8" }),
  /** The scarf over the obi, and every lining: camellia red. */
  RED = fabric("cotton", "#d8283e", { light: "#ff8c8c", deep: "#7c0f24" });
export const FROST = "#a9d3f2";
/** How far down the head shades it. */
export const SHADE = [111, 130] as const;
