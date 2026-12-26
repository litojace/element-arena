import { fabric } from "../../fabric";
import type { Mitt } from "../../vestment/held";
import type { Porcelain } from "../../vestment/porcelain";

/** Starlit Relic: white ware under a lilac glaze, and the night it charts. */
export const WARE: Porcelain = {
  white: "#fffcff",
  shade: "#ddd0ee",
  glaze: "#c08cff",
  pool: "#5b34b8",
  light: "#f6e6ff",
};
export const INK = "#3b2268";
/** The night on its charts: enamel, blue where the sky is deepest. */
export const SKY: Porcelain = {
  white: "#5a4fc4",
  shade: "#231a6b",
  glaze: "#5145b4",
  pool: "#1b1354",
  light: "#cfe0ff",
};
/** Ware under a thin wash of the glaze: beside its white head, never as white. */
export const MIST: Porcelain = {
  ...WARE,
  white: "#d3b4fb",
  shade: "#a97fe6",
};
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#fffdff", mid: "#f1e6ff", deep: "#c3a8ea", ink: "#472868" },
};
export const MOONCLOTH = fabric("silk", "#fbf6ff", {
    light: "#ffffff",
    deep: "#b49ad6",
  }),
  DUSK = fabric("silk", "#8a63d8", { light: "#d9c2ff", deep: "#42268c" });
