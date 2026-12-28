import type { LeafTones } from "../../../../champion-redesign/plants";
import { fabric } from "../../fabric";
import type { Mitt } from "../../vestment/held";
import type { Porcelain } from "../../vestment/porcelain";

/** Bloomglaze: white ware under a peony-pink glaze, and leaves off its back. */
export const WARE: Porcelain = {
  white: "#fffaf8",
  shade: "#ecc9d3",
  glaze: "#ff8db4",
  pool: "#b8396c",
  light: "#fff2a8",
};
export const INK = "#4f1f36";
export const LEAF: LeafTones = { blade: "#79bf5b", vein: "#2c6236" },
  YOUNG: LeafTones = { blade: "#b2dc74", vein: "#4c8a3c" };
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#fafdf2", mid: "#dcf1d4", deep: "#9cc59a", ink: "#21492a" },
  claws: "#d9c48e",
};
export const LINEN = fabric("cotton", "#fff6f0", {
    light: "#ffffff",
    deep: "#c99aa8",
  }),
  PEONY = fabric("silk", "#f77fa8", { light: "#ffd0de", deep: "#a83264" });
