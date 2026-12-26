import { fabric } from "../../fabric";
import type { Porcelain } from "../../vestment/porcelain";
import type { Mitt } from "../../vestment/held";

/** Dawnglaze: white ware, a glaze as yellow as first light, and bath linen. */
export const WARE: Porcelain = {
  white: "#fffdf4",
  shade: "#e6dcc8",
  glaze: "#ffd873",
  pool: "#cf8420",
  light: "#fffdf0",
};
export const INK = "#4a2f1a";
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#f7ecdf", mid: "#efddcb", deep: "#bea995", ink: "#4a2e18" },
};
export const LINEN = fabric("cotton", "#fff9ec", {
    light: "#ffffff",
    deep: "#c9b08c",
  }),
  /** The color of the clouds a minute before the sun. */
  ROSE = fabric("silk", "#f59a86", { light: "#ffd9c6", deep: "#a84a48" });
