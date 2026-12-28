import { fabric } from "../../fabric";

/** Astrabun's outline in this skin. */
export const INK = "#23573f";
/** Its own white paw. */
export const PAW = {
  lit: "#ffffff",
  mid: "#f6faf6",
  deep: "#c2e8d6",
  ink: INK,
};
/** The robe: white silk, violet in the shade like the moon's own light. */
export const MOON = fabric("silk", "#f4f0f8", {
    light: "#ffffff",
    deep: "#a79ac6",
  }),
  /** Collar, sash and sleeve ends. */
  GOLD = fabric("silk", "#eab63e", { light: "#fff0ae", deep: "#a06616" }),
  /** The skirt under it, and the cloud collar's lining. */
  JADE = fabric("silk", "#7fcfae", { light: "#ddfbec", deep: "#2f7d64" });
export const THREAD = "#fff3bd",
  ROSE = "#ff9dbd",
  PALE = "#c9d6f2";
/** How far down the head shades robe and sleeves. */
export const SHADE = [108, 124] as const;
