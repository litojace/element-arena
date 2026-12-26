import { fabric } from "../../fabric";

/** Mossloth's outline in this skin. */
export const INK = "#0a1209";
export const SHADE = [112, 134] as const;
export const CREAM = fabric("cotton", "#f3e6cc", {
    light: "#fffdf2",
    deep: "#a08a68",
  }),
  /** The apron: canvas the color of the clay it is always covered in. */
  CANVAS = fabric("cotton", "#c98a55", { light: "#f4c795", deep: "#794322" }),
  /** The head cloth, the waistcoat and the apron's strings. */
  INDIGO = fabric("cotton", "#3d5f97", { light: "#8fb4e6", deep: "#1b2f56" });
export const CLAY = { wet: "#f1ddc4", dry: "#e2c4a2" };
