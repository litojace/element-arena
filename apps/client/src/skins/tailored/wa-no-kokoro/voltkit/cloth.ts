import { fabric } from "../../fabric";

/** Voltkit's paws in this skin are paler than its coat: for the one drawn anew. */
export const PAW = {
  lit: "#e4dfea",
  mid: "#bab3d2",
  deep: "#8b82b4",
  ink: "#120f33",
};
export const INK = "#120f33";
/** The haori: silk, the indigo of a sky before the storm. */
export const STORM = fabric("silk", "#263370", {
    light: "#8fa6f0",
    deep: "#0c1238",
  }),
  /** The kimono under it, and the clouds. */
  CLOUD = fabric("cotton", "#d5ddf4", { light: "#ffffff", deep: "#7784bd" }),
  /** The sash. */
  AMBER = fabric("silk", "#f0b93a", { light: "#fff0ae", deep: "#a15f12" }),
  /** The loose trousers, tied below the knee. */
  SLATE = fabric("cotton", "#8d9ad0", { light: "#dfe6ff", deep: "#3a4584" });
export const GILT = { lit: "#fffac0", base: "#ffcf3a", ink: "#5b3a08" };
export const SHADE = [112, 134] as const;
