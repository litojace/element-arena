import { group } from "../../../../champion-redesign/kit";
import { blackSteel, plate } from "../../armor/steel";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";

/** The Crimson Sovereign's steel, black with wine in it, and its blood light. */
export const STEEL = {
  ...blackSteel("#ff2d55", "#ffe1e6"),
  deep: "#0e0609",
  base: "#41303a",
  light: "#a58b98",
  edge: "#f3dde3",
};
export const INK = "#070203";
export const VELVET = fabric("silk", "#2a171e", {
    light: "#7d5563",
    deep: "#080304",
  }),
  BLOOD = fabric("silk", "#b0152f", { light: "#ff7d8c", deep: "#40040f" });

/** One thorn, `long` tall, growing up from (x, y), turned by `turn`. */
export const thorn = (
  k: Kit,
  name: string,
  x: number,
  y: number,
  long: number,
  turn: number,
  half = 4,
) =>
  group(
    plate(
      k,
      name,
      `M${-half} 3Q${-half * 0.5} ${-long * 0.5} ${half * 0.7} ${-long}Q${half * 0.8} ${-long * 0.4} ${half} 3Z`,
      STEEL,
      { span: [-half, -long, half, 2], rim: 1 },
    ),
    `translate(${x} ${y}) rotate(${turn})`,
  );
