import { group, line } from "../../../../champion-redesign/kit";
import { fabric } from "../../fabric";
import { goldRod, type Porcelain } from "../../vestment/porcelain";

/** Frostglaze: white ware under the blue of deep snow, and its lace. */
export const WARE: Porcelain = {
  white: "#fbfdff",
  shade: "#c4d5ea",
  glaze: "#83b4ee",
  pool: "#3c5fae",
  light: "#e4f6ff",
};
export const INK = "#33406b";
export const LACE = fabric("silk", "#eaf3fd", {
    light: "#ffffff",
    deep: "#8aa5cf",
  }),
  SNOW = fabric("silk", "#7ea9e4", { light: "#dcecff", deep: "#33519b" });

const n = (v: number) => v.toFixed(1);
/** Six arms with two pairs of branches: a snow crystal of radius `r`. */
export const crystal = (r: number, from = 0) =>
  [0, 60, 120, 180, 240, 300]
    .map((turn) => {
      const at = (t: number, reach: number) => {
        const a = ((turn + t) * Math.PI) / 180;
        return `${n(Math.sin(a) * reach)} ${n(-Math.cos(a) * reach)}`;
      };
      return `M${at(0, from)}L${at(0, r)}M${at(-20, r * 0.92)}L${at(0, r * 0.68)}L${at(20, r * 0.92)}M${at(-26, r * 0.62)}L${at(0, r * 0.4)}L${at(26, r * 0.62)}`;
    })
    .join("");
/** One worked in lace. */
export const laceFlake = (x: number, y: number, r: number, color = "#ffffff") =>
  group(
    line(crystal(r), color, Math.max(1.1, r * 0.14), 0.95),
    `translate(${x} ${y})`,
  );
/** One of gold rod. */
export const goldFlake = (r: number, width: number, from = 0) =>
  goldRod(crystal(r, from), INK, width);
