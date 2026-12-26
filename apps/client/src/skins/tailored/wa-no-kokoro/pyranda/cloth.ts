import { fabric } from "../../fabric";

/** Pyranda's outline in this skin. */
export const INK = "#4b1b39";
/** The kimono: cotton in thin brown stripes. */
export const STRAW = fabric("cotton", "#f4e3bb", {
    light: "#fffbea",
    deep: "#b48e58",
  }),
  /** The apron: stiff sailcloth dyed in indigo. */
  INDIGO = fabric("cotton", "#27408c", { light: "#7f9fe6", deep: "#101c4a" }),
  /** The head cloth. */
  SEA = fabric("cotton", "#3b7fd0", { light: "#b9e0ff", deep: "#173f80" }),
  RED = fabric("cotton", "#d8463c", { light: "#ffa38c", deep: "#7d1a22" });
export const STRIPE = "#b8763a",
  WHITE = "#fffaf0",
  FOAM = "#e6f4ff";
export const SHADE = [112, 130] as const;
/** From where to where the kimono turns from the light, sleeves included. */
export const SPAN = [72, 124, 130, 146] as const;
