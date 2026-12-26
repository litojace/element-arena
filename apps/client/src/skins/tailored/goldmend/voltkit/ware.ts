import { group, line } from "../../../../champion-redesign/kit";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";
import { goldwork, type Porcelain } from "../../vestment/porcelain";
import type { Mitt } from "../../vestment/held";

/** Thunderglaze: white ware under a storm-blue glaze, and its silks. */
export const WARE: Porcelain = {
  white: "#fbf7ec",
  shade: "#c3d3dc",
  glaze: "#2f9cc4",
  pool: "#13527f",
  light: "#7ff0ff",
};
export const INK = "#4a3015";
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#fffbec", mid: "#fff3ce", deep: "#d8c7a1", ink: "#6a4a1f" },
};
export const IVORY = fabric("silk", "#f6ecd2", {
    light: "#ffffff",
    deep: "#a98d62",
  }),
  STORM_SILK = fabric("silk", "#2479a8", { light: "#8fd8ef", deep: "#0f3a63" });

/** A bolt of gold standing on (0, 0), 30 tall. */
export const BOLT =
  "M-2.6 0L2.2 -12.6L-6.4 -10.4L2.6 -28L10.4 -32L5.2 -19L12 -20.4L-1 0Z";
export const goldBolt = (k: Kit, name: string, transform: string) =>
  group(goldwork(k, name, BOLT, [-4, -28, 9, -4]), transform);
/** A rolling storm cloud as a potter paints it, round (0, 0). */
export const cloud = (transform: string, color: string = WARE.pool) =>
  group(
    line(
      "M-11 5Q-15 4 -14 0Q-13 -4 -9 -3.4Q-8 -9 -2.6 -8.6Q2 -8 2.4 -4Q6 -7 9.4 -4.4Q12.6 -1 9.6 2.4M-9 -3.4Q-5 -3 -5.6 .6Q-7 2.6 -8.6 1M2.4 -4Q4.6 -1 2 1.4Q-.6 2 -.4 -.6M-11 5H13",
      color,
      1.7,
    ),
    transform,
  );
