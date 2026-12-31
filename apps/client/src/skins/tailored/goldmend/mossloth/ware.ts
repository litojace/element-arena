import type { LeafTones } from "../../../../champion-redesign/plants";
import { fabric } from "../../fabric";
import type { Mitt } from "../../vestment/held";
import type { Porcelain } from "../../vestment/porcelain";

/** Lotus Relic: white ware under a glaze as deep as its pond, and pads on it. */
export const WARE: Porcelain = {
  white: "#fffdf6",
  shade: "#cfdcd8",
  glaze: "#35a39c",
  pool: "#124e58",
  light: "#fff2b0",
};
export const INK = "#2b3a34";
/** What a night lotus has at the tip of each petal. */
export const DUSK = { pale: "#d5dbff", deep: "#8f9df2" };
export const PAD = { lit: "#c3e47c", base: "#7fbf55", deep: "#37753f" };
export const LEAF: LeafTones = { blade: PAD.base, vein: PAD.deep };
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#fefbf3", mid: "#ece4d7", deep: "#b9a684", ink: "#46351f" },
  claws: "#8d7350",
};
export const LINEN = fabric("cotton", "#fdf8ea", {
    light: "#ffffff",
    deep: "#a5b3a6",
  }),
  WATER = fabric("silk", "#2f9c98", { light: "#a4ebe0", deep: "#114a55" });
