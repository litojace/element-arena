import { furOf } from "../../../../champion-redesign/plush/base";
import { fabric } from "../../fabric";
import type { LacedPlates } from "../laced-plates";

export const INK = "#06050f";
/** Terradon's paw in this skin (wa-art.ts), and its claws. */
export const PAW = {
  fur: furOf(
    {
      light: "#e1a192",
      mid: "#3c349c",
      dark: INK,
      glow: "#8ed066",
      accent: "#413a99",
    },
    0.34,
  ),
  claws: "#e1a192",
};
export const GILT = "#f0bf48";
const LACQUER = fabric("silk", "#2c3f92", {
  light: "#9db2ff",
  deep: "#10163f",
});
/** The laces, and all else of silk on it. */
export const VERMILION = fabric("silk", "#ea4a2f", {
    light: "#ffab80",
    deep: "#861a1c",
  }),
  /** The sleeves and the trousers under the plates. */
  CREAM = fabric("cotton", "#f0e2c4", { light: "#fffaf0", deep: "#9c8468" }),
  GOLD = fabric("silk", GILT, { light: "#fff2b0", deep: "#93600f" });
export const PLATES: LacedPlates = {
  lacquer: LACQUER,
  lace: VERMILION,
  gilt: GILT,
  ink: INK,
};
export const SHADE = [112, 132] as const;
