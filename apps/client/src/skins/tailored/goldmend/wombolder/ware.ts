import type { CrystalLight } from "../../crystal";
import { fabric } from "../../fabric";
import type { Mitt } from "../../vestment/held";
import type { Porcelain } from "../../vestment/porcelain";

/** Bedrock Relic: white ware under a clay glaze, topaz grown in it. */
export const WARE: Porcelain = {
  white: "#fffaf2",
  shade: "#e0cdb8",
  glaze: "#e08a4c",
  pool: "#8a3c1a",
  light: "#ffe9c4",
};
export const INK = "#472617";
/** The dark round the crystals, and the blue band every agate has. */
export const HOLLOW = "#5a2410",
  AGATE = "#3f8f96";
export const TOPAZ: CrystalLight = {
  root: "#b4521a",
  body: "#ffb04f",
  tip: "#fff6dc",
  far: "#d8772a",
};
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#fbf5ed", mid: "#e7dcd0", deep: "#b9a896", ink: "#3e2a1a" },
  claws: "#8f7f72",
};
export const SHIRT = fabric("cotton", "#fbf0de", {
    light: "#ffffff",
    deep: "#bf9f7c",
  }),
  DENIM = fabric("cotton", "#c9743f", { light: "#f0a876", deep: "#7a3818" }),
  KERCHIEF = fabric("cotton", "#4a9aa0", { light: "#9fd9d6", deep: "#1f5058" });
