import { fabric } from "../../fabric";

/** Wombolder's outline in this skin. */
export const INK = "#473911";
/** The shirt: homespun dyed with the củ nâu, a yam that gives a red brown. */
export const BROWN = fabric("cotton", "#8f4f30", {
    light: "#d59a6a",
    deep: "#472013",
  }),
  /** The trousers, dyed once more, and darker for it. */
  DARK = fabric("cotton", "#5b3a26", { light: "#9f7350", deep: "#2c190f" }),
  /** The cloth round the waist, the headcloth's own. */
  HEMP = fabric("cotton", "#dcc08a", { light: "#fff3d2", deep: "#8e6832" }),
  /** The patch: a newer piece of the same dye. */
  PATCH = fabric("cotton", "#b5754a", { light: "#e8b487", deep: "#6d3a20" });
export const HORN = "#f4e3bd",
  THREAD = "#f0d6a4";
/** Its paw and claws, as its own arms are painted. */
export const PAW = {
  fur: { lit: "#dde0c3", mid: "#d2ae4a", deep: "#ae903b", ink: INK },
  claws: "#7a5a1c",
};
/** How far down the head shades shirt and sleeves. */
export const SHADE = [113, 132] as const;
