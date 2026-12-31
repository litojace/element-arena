import { fabric } from "../fabric";

/**
 * The set's dyes: every robe is one piece of cotton in one color, indigo or
 * tea green, under the same blossom pink obi. Nothing on it shines.
 */
export const INDIGO = {
  deep: fabric("cotton", "#2c3a80", { light: "#7487d0", deep: "#131a48" }),
  mid: fabric("cotton", "#44579f", { light: "#93a5e2", deep: "#222d68" }),
  pale: fabric("cotton", "#7f9dd6", { light: "#c9daf8", deep: "#45609f" }),
  darkest: fabric("cotton", "#1f2452", { light: "#5a65ab", deep: "#0c0e2a" }),
} as const;
export const GREEN = {
  matcha: fabric("cotton", "#7ea552", { light: "#c6dc94", deep: "#41622c" }),
  deep: fabric("cotton", "#3f7150", { light: "#8bbd92", deep: "#1c4030" }),
  pale: fabric("cotton", "#a3c386", { light: "#dfeec2", deep: "#5f8451" }),
} as const;
/** The obi, and the bow it is tied in. */
export const BLOSSOM = fabric("cotton", "#f2a6bf", {
  light: "#ffdde6",
  deep: "#b4587f",
});
/** Bleached cotton: the line inside the sleeves, the hem and the collar. */
export const BLEACHED = "#fbf1ec";
export const SHADE = [112, 133] as const;
