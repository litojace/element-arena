import { fabric } from "../../fabric";

/** Astrabun's outline in this skin. */
export const INK = "#292410";
/** The kimono: silk the color of the harvest moon. */
export const MOONLIT = fabric("silk", "#fff7e2", {
    light: "#ffffff",
    deep: "#c3a987",
  }),
  /** The obi and the collar: the blue of the evening. */
  EVENING = fabric("silk", "#5464b4", { light: "#a9b6f2", deep: "#28306c" }),
  /** The cord over the obi, and the lining. */
  VERMILION = fabric("silk", "#d8432f", { light: "#ff9b7c", deep: "#86201a" });
/** A plume of pampas grass, and its stalk. */
export const PLUME = { lit: "#fff6dc", base: "#e2bb6c", deep: "#a97a2c" },
  STALK = "#a58a3c";
export const SHADE = [112, 132] as const;
/** As white as the paw on the mallet, which an ultimate closes (mallet.ts). */
export const PAW = {
  lit: "#fffdff",
  mid: "#f8f3e8",
  deep: "#d6cbac",
  ink: INK,
};
