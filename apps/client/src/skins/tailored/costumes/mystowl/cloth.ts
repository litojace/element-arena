import { fabric } from "../../fabric";

/** Mystowl's outline in this skin. */
export const INK = "#1d3b2a";
/**
 * Three gowns one over another (mớ ba): the outer one in a quiet brown, the
 * two inner ones bright, seen as colored edges wherever the outer one opens.
 */
export const BROWN = fabric("silk", "#80492a", {
    light: "#d79a62",
    deep: "#3d1c18",
  }),
  LEMON = fabric("silk", "#f0c338", { light: "#fff0a4", deep: "#9a6414" }),
  LOTUS = fabric("silk", "#f0709e", { light: "#ffc6d8", deep: "#9a2a5c" });
/** The breast cloth (yếm thắm), the two sashes and the long black skirt. */
export const YEM = fabric("silk", "#e2332f", {
    light: "#ff9a7c",
    deep: "#8a1428",
  }),
  GREEN = fabric("silk", "#2fa85c", { light: "#a4efb0", deep: "#125436" }),
  SKIRT = fabric("silk", "#2c2834", { light: "#746c8c", deep: "#110e18" });
/** How far down the head shades gown and sleeves: short, to keep the open neck bright. */
export const SHADE = [110, 126] as const;
