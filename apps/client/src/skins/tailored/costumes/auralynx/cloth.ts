import { fabric } from "../../fabric";

/** Auralynx's outline in this skin. */
export const INK = "#584634";
/** The practice clothes: one strong blue cotton, jacket and trousers alike. */
export const BLUE = fabric("cotton", "#2f66bd", {
    light: "#8fbdf2",
    deep: "#173674",
  }),
  TROUSER = fabric("cotton", "#2a5caf", { light: "#7eabe4", deep: "#14306a" }),
  /** The collar band, folded double and sewn through in rows. */
  BAND = fabric("cotton", "#2756a6", { light: "#86b4ec", deep: "#122c64" }),
  BELT = fabric("cotton", "#f3bd3c", { light: "#fff0a6", deep: "#a3651a" });
/** The rows of stitching. */
export const THREAD = "#b9d6fb";
/** The clouds, a lighter blue than the cloth, and the lapel's piping. */
export const CLOUD = "#8db8f0",
  PIPING = "#f3c44e";
/** Its paw, as its own arms are painted. */
export const PAW = {
  fur: { lit: "#eef0f6", mid: "#dcdfe9", deep: "#b7b4bd", ink: INK },
};
/** How far down the head shades jacket and sleeves. */
export const SHADE = [112, 131] as const;
