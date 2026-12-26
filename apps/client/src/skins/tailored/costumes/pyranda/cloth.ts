import { fabric } from "../../fabric";

/** Pyranda's outline in this skin. */
export const INK = "#171207";
/** The gown: raw silk left its own cream. */
export const CREAM = fabric("silk", "#ecdab4", {
    light: "#fffaea",
    deep: "#a07c4e",
  }),
  /** The skirt, dyed with brown yam and steeped in mud. */
  BROWN = fabric("cotton", "#643a24", { light: "#a8714a", deep: "#2c140c" }),
  /** The bodice under the gown, peach pink. */
  PEACH = fabric("silk", "#ee8b98", { light: "#ffd6d2", deep: "#a83f58" }),
  /** The soft sash, chestnut brown. */
  SASH = fabric("silk", "#9a4f27", { light: "#e29a5f", deep: "#4d2010" });
/** How far down the head shades gown and sleeves. */
export const SHADE = [112, 130] as const;
/** From where to where the gown turns from the light, on gown and sleeve root. */
export const GOWN_SPAN = [72, 124, 130, 146] as const;
