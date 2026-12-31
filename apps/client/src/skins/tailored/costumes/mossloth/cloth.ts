import { fabric } from "../../fabric";

/** Mossloth's outline in this skin. */
export const INK = "#1b1b29";
/** The gauze (the): plain, and the warm black of old ink. */
export const GAUZE = fabric("silk", "#2f2b33", {
    light: "#8d8794",
    deep: "#121017",
  }),
  /** The white tunic under it, longer than the gown and its sleeves. */
  WHITE = fabric("cotton", "#f4f0e6", { light: "#ffffff", deep: "#a59c90" });
export const GOLD = "#f2c14e",
  JADE = { lit: "#b8f0c8", base: "#4fae7a", deep: "#1f6b4a" },
  CORD = "#d8302c";
/** How much of the white shows through one layer of the gauze (0 to 1). */
export const SHEER = 0.08;
/** How far down the head shades gown and sleeves. */
export const SHADE = [113, 134] as const;
/** Its paw and hooks, as its own arms are painted. */
export const PAW = {
  fur: { lit: "#d8ccd2", mid: "#8080ac", deep: "#66668a", ink: INK },
  claws: "#fbf1d6",
};
