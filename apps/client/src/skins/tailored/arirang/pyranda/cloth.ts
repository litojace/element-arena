import { fabric } from "../../fabric";

/** Pyranda's outline in this skin. */
export const INK = "#060e09";
export const SHADE = [112, 130] as const;
/** From where to where the coat turns from the light, sleeves included. */
export const SPAN = [72, 124, 130, 146] as const;
/** The coat: cotton padded and sewn through in rows. */
export const BROWN = fabric("cotton", "#a5683a", {
    light: "#efb87e",
    deep: "#552c16",
  }),
  /** The cap's suede. */
  SUEDE = fabric("cotton", "#6e4326", { light: "#b98151", deep: "#361d0f" }),
  /** Its lining, turned up at the brow. */
  FLEECE = fabric("cotton", "#f5e6c8", { light: "#fffdf2", deep: "#b0916a" }),
  RED = fabric("cotton", "#d63a34", { light: "#ff9a82", deep: "#7e1420" }),
  DARK = fabric("cotton", "#46506a", { light: "#8d9cc0", deep: "#20263a" });
