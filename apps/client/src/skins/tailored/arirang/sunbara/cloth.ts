import { fabric } from "../../fabric";

/** Sunbara's outline in this skin. */
export const INK = "#090e06";
export const SHADE = [114, 134] as const;
/** The knitted shirt under it all. */
export const YELLOW = fabric("cotton", "#ffcf3d", {
    light: "#fff3a8",
    deep: "#b0741a",
  }),
  /** The quilted waistcoat, and the red it is bound with. */
  LILAC = fabric("cotton", "#c9b4ee", { light: "#f6eeff", deep: "#7460ab" }),
  BOUND = fabric("cotton", "#e2467c", { light: "#ffb0c8", deep: "#8e1c4c" }),
  /** The wide flowered trousers. */
  PLUM = fabric("cotton", "#6b3f8f", { light: "#b98be0", deep: "#371b52" }),
  APRON = fabric("cotton", "#fff7ea", { light: "#ffffff", deep: "#b9a68e" }),
  SCARF = fabric("cotton", "#ff7fae", { light: "#ffd3e2", deep: "#b23a70" }),
  RUBBER = fabric("silk", "#e8283a", { light: "#ff9a94", deep: "#8a0e22" });
export const BLOOM = { petal: "#f0528a", lit: "#ffd0e0", heart: "#ffd24a" },
  WHITE_BLOOM = { petal: "#ffffff", lit: "#ffffff", heart: "#ffb43a" };
