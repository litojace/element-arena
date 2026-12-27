import { fabric } from "../../fabric";

/** Shadopus's outline in this skin. */
export const INK = "#0f0505";
/** The dark blue a shinobi wore by night: softer to the eye there than black. */
export const DUSK = fabric("cotton", "#3f4488", {
    light: "#9fa8ee",
    deep: "#191a48",
  }),
  /** The sash, the ties and the binding of the sleeves. */
  VIOLET = fabric("cotton", "#8a6bd0", { light: "#d9c6ff", deep: "#46308a" });
export const STEEL = { lit: "#f6f9ff", base: "#b9c4d8", deep: "#66718c" };
export const SHADE = [114, 132] as const;
