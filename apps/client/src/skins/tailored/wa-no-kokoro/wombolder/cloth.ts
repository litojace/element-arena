import { fabric } from "../../fabric";

/** Wombolder's outline in this skin. */
export const INK = "#280713";
/** The padded coat and hood, in the red of the lucky doll. */
export const RED = fabric("cotton", "#d02a2c", {
    light: "#ff8a6a",
    deep: "#7a0d1c",
  }),
  /** The collar, the lining and the hood's edge. */
  CREAM = fabric("cotton", "#fbeed0", { light: "#ffffff", deep: "#b48f5c" });
/** What is worked on them in thread. */
export const GOLD = { lit: "#ffe9a0", base: "#f3bd45", deep: "#a26a18" };
export const SHADE = [112, 134] as const;
/** Its paw and claws, as its own arms are painted. */
export const PAW = {
  fur: { lit: "#e7cfc6", mid: "#cf3f70", deep: "#97183f", ink: INK },
  claws: "#5c1a34",
};
