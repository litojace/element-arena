import { fabric } from "../../fabric";

/** Auralynx's outline in this skin. */
export const INK = "#0e0607";
/** The dobok: white cotton, starched, its shade a cool blue. */
export const WHITE = fabric("cotton", "#f2f3f8", {
    light: "#ffffff",
    deep: "#a3a9c4",
  }),
  /** The band round the neck and the belt, both black: a black belt's suit. */
  BLACK = fabric("cotton", "#2c2a35", { light: "#6d6a80", deep: "#0e0d14" }),
  RED = fabric("cotton", "#e0303a", { light: "#ff9a8f", deep: "#86141f" });
/** The thread the grades on the belt are worked in. */
export const GOLD = "#ffcf4f";
/** Its paw, as its own arms are painted. */
export const PAW = {
  fur: { lit: "#f0d9cf", mid: "#dbb3a8", deep: "#a9736f", ink: INK },
};
export const SHADE = [112, 131] as const;
