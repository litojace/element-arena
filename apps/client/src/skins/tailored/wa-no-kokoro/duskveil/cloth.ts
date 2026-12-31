import { fabric } from "../../fabric";

/** Duskveil's outline in this skin (wa-art.ts). */
export const INK = "#2c0d08";
/** The haori: ash gray, lined and bound in the lantern's red. */
export const ASH = fabric("cotton", "#8d8794", {
    light: "#dcd6e0",
    deep: "#474152",
  }),
  RED = fabric("cotton", "#d9432f", { light: "#ff9d78", deep: "#7e1720" }),
  SASH = fabric("cotton", "#332b3d", { light: "#7d7390", deep: "#17121f" });
/** Its hood: a lantern's paper with the light behind it. */
export const PAPER = fabric("cotton", "#ec7565", {
  light: "#ffc9b4",
  deep: "#98303a",
});
export const CREAM = "#fff1d8",
  WOOD = { base: "#8a5a34", lit: "#d9a468" },
  LACQUER = { base: "#2b2433", lit: "#8d82a0" },
  WISP = { lit: "#c9fff2", base: "#6fe3cf" };
export const SHADE = [112, 134] as const;
