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
/** The paler paws of this skin. */
export const PAW = {
  lit: "#fffdf4",
  mid: "#eee3c2",
  deep: "#c3ae78",
  ink: INK,
};
