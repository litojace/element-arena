import { tonesOf } from "../../../../champion-redesign/plush/halcyra";
import { fabric } from "../../fabric";

/** Halcyra's colors in this skin (wa-art.ts), for the wings drawn anew. */
export const FEATHERS = tonesOf({
  light: "#e3e0b5",
  mid: "#c385d5",
  dark: "#33183b",
  glow: "#c9f4ff",
  accent: "#cb78d1",
});
export const INK = "#33183b";
/** The practice jacket: thick white cotton. */
export const WHITE = fabric("cotton", "#f4f1ea", {
    light: "#ffffff",
    deep: "#8d93b8",
  }),
  /** The hakama, dyed deep in indigo. */
  INDIGO = fabric("cotton", "#2c3b86", { light: "#7f93e0", deep: "#121a4c" }),
  /** The chest guard, and the quiver's lacquer. */
  BLACK = fabric("hemp", "#2b2740", { light: "#8d86b8", deep: "#0d0a1c" }),
  /** The glove: smoked deerskin. */
  DEER = fabric("cotton", "#b9834a", { light: "#f0c58a", deep: "#5d381d" });
export const CORD = "#7a3fae";
/** How far down the head shades it. */
export const SHADE = [112, 132] as const;
