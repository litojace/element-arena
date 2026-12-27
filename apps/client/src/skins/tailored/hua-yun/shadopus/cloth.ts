import { fabric } from "../../fabric";

/** Shadopus's outline in this skin (hua-art.ts). */
export const INK = "#0a1a3e";
/** The robe: the blue of ink let down with water. */
export const NIGHT = fabric("cotton", "#2f4274", {
    light: "#8ea6e0",
    deep: "#121b3c",
  }),
  /** Collar and sash: undyed linen. */
  LINEN = fabric("cotton", "#e6dcc6", { light: "#ffffff", deep: "#958a76" }),
  LEATHER = fabric("cotton", "#8a5a38", { light: "#d9a574", deep: "#45281a" }),
  GAUZE = "#dcebff";
export const BAMBOO = { lit: "#ffe9b4", base: "#d9ae62", deep: "#8a5c28" };
export const SHADE = [114, 132] as const;
