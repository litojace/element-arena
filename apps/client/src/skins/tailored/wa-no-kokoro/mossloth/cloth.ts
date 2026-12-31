import { furOf } from "../../../../champion-redesign/plush/base";
import { fabric } from "../../fabric";

/** Mossloth's coat in this skin (wa-art.ts), for the paw drawn anew. */
export const PAW = {
  fur: furOf(
    {
      light: "#e8e3d9",
      mid: "#9cd853",
      dark: "#24380d",
      glow: "#d7f3ab",
      accent: "#ff9cc2",
    },
    0.26,
  ),
  claws: "#fbf1d6",
};
export const INK = "#24380d";
/** The haori: raw silk, the green of old moss. */
export const MOSS = fabric("cotton", "#3f6b33", {
    light: "#93bd6c",
    deep: "#18330f",
  }),
  /** The kimono under it. */
  CREAM = fabric("cotton", "#f3ead2", { light: "#fffdf4", deep: "#a8946a" }),
  /** The hakama. */
  NIGHT = fabric("cotton", "#3a3a58", { light: "#8f91bd", deep: "#171730" }),
  /** The silk square a host wipes his things with. */
  RUSSET = fabric("silk", "#d0622e", { light: "#ffc08a", deep: "#6d2712" });
export const SHADE = [113, 134] as const;
