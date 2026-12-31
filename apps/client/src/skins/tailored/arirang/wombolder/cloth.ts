import { fabric } from "../../fabric";

/** Wombolder's outline in this skin. */
export const INK = "#155257";
/** How far down the head shades jacket and sleeves. */
export const SHADE = [113, 131] as const;
/** The short work jacket: bleached hemp. */
export const WHITE = fabric("cotton", "#f8f4e8", {
    light: "#ffffff",
    deep: "#a3a396",
  }),
  /** The shorts of the blue side. */
  BLUE = fabric("cotton", "#2c62c8", { light: "#8fb8ff", deep: "#142e70" }),
  /** The band the other wrestler takes hold of. */
  RED = fabric("cotton", "#dc3a34", { light: "#ff9d88", deep: "#7e1622" }),
  TOWEL = fabric("cotton", "#fdfaf0", { light: "#ffffff", deep: "#b3aca0" });
