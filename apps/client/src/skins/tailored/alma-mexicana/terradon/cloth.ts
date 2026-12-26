import { fabric } from "../../fabric";

/** Terradon's outline in this skin. */
export const INK = "#1f2350";
/** Its paw and claws, as its own arms are painted. */
export const PAW = {
  fur: { lit: "#cfc3d8", mid: "#ab9cc0", deep: "#7d6fa6", ink: INK },
  claws: "#5a4632",
};
/** The potter's smock, and the trousers under it. */
export const CREAM = fabric("cotton", "#f8efd9", {
    light: "#ffffff",
    deep: "#a99a9f",
  }),
  BLUE = fabric("cotton", "#3f63c4", { light: "#9dbcff", deep: "#1c2a72" }),
  LEATHER = fabric("cotton", "#b06a38", { light: "#eab07a", deep: "#5a2b17" });
export const SHADE = [112, 130] as const;
