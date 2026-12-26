import { fabric } from "../../fabric";

/** An unbleached smock, the beret's red, a beech palette, and its own line. */
export const INK = "#544c0e";
export const SMOCK = fabric("cotton", "#fbf6ea", {
    light: "#ffffff",
    deep: "#aca894",
  }),
  RED = fabric("cotton", "#d3353f", { light: "#ff9a8a", deep: "#7c1226" }),
  BEECH = { lit: "#f6d3a0", mid: "#d99f5e", deep: "#93602f" };
export const PAINTS = [
  "#ff5a5f",
  "#ffb52e",
  "#ffe04a",
  "#4fc46a",
  "#3f9df2",
  "#a96cf0",
];
export const SHADE = [118, 134] as const;
