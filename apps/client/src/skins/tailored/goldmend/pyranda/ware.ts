import { fabric } from "../../fabric";
import type { Porcelain } from "../../vestment/porcelain";
import type { Mitt } from "../../vestment/held";

/** Emberkiln: white ware under a persimmon glaze, and silk of the same. */
export const WARE: Porcelain = {
  white: "#fffaf2",
  shade: "#e2d2cc",
  glaze: "#ff8f5a",
  pool: "#b8401c",
  light: "#ffe0b0",
};
export const INK = "#40241f";
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#c89e92", mid: "#9f7469", deep: "#6f4138", ink: "#4a1a12" },
};
export const CREAM = fabric("silk", "#fdf3e6", {
    light: "#ffffff",
    deep: "#bfa294",
  }),
  PERSIMMON = fabric("silk", "#dc5a2c", {
    light: "#ffb48a",
    deep: "#7a2611",
  });
/** The hearth's own sign: a small flame. */
export const HEARTH_FIRE =
  "M0 10Q-9 9 -9 1Q-9 -5 -4 -9Q-4 -4 -1.4 -4Q-2 -11 4 -16Q4 -10 7.4 -6Q10 -2 9 3Q7.6 9 0 10Z";
