import { dot } from "../../../../champion-redesign/kit";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";
import type { Porcelain } from "../../vestment/porcelain";
import type { Mitt } from "../../vestment/held";

/** Celadon Tide: white ware under a jade-green glaze, and silks of the sea. */
export const WARE: Porcelain = {
  white: "#f7fbf3",
  shade: "#bcd6cd",
  glaze: "#5fbd9f",
  pool: "#1d6f68",
  light: "#c9fff0",
};
export const INK = "#3c3a1c";
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#effcfe", mid: "#caf3f8", deep: "#9ac4ce", ink: "#113f57" },
};
export const FOAM = fabric("silk", "#eef6ea", {
    light: "#ffffff",
    deep: "#7fa79a",
  }),
  JADE = fabric("silk", "#3f9f8c", { light: "#a8ebd4", deep: "#12504f" });
/** The sea itself, in the blue it wore before: its train and what it pours. */
export const SEA = fabric("silk", "#3f8fd0", {
  light: "#b9e4ff",
  deep: "#174a82",
});
/** A pearl, with the sea's pink and green in it. */
export const pearl = (k: Kit, name: string, x: number, y: number, r: number) =>
  dot(x, y, r + 1, r + 1, INK) +
  dot(
    x,
    y,
    r,
    r,
    k.radial(
      name,
      [x - r * 0.36, y - r * 0.4, r * 1.5],
      [
        [0, "#ffffff"],
        [0.45, "#fbeef0"],
        [0.8, "#c8e4dc"],
        [1, "#8fb6b0"],
      ],
    ),
  ) +
  dot(x - r * 0.34, y - r * 0.38, r * 0.26, r * 0.22, "#ffffff");
