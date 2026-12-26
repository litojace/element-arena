import { mixHex } from "../../../../champion-markings";
import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { fabric } from "../../fabric";
import type { Porcelain } from "../../vestment/porcelain";

/** Oracle Porcelain: white ware under a twilight glaze, and its silks. */
export const WARE: Porcelain = {
  white: "#fdf5fb",
  shade: "#d9c3e4",
  glaze: "#9a5bd0",
  pool: "#432079",
  light: "#ffc2f3",
};
export const INK = "#46205a";
export const PEARL = fabric("silk", "#f8e9f5", {
    light: "#ffffff",
    deep: "#a97fb8",
  }),
  NIGHT = fabric("silk", "#4a2a94", { light: "#a987ea", deep: "#1d0f4c" });
export const STARLIGHT = "#fff0b0";

/** A four-pointed star. */
export const spark = (x: number, y: number, r: number, color = STARLIGHT) => {
  const q = r * 0.2;
  return flat(
    `M${x} ${y - r}Q${x + q} ${y - q} ${x + r} ${y}Q${x + q} ${y + q} ${x} ${y + r}Q${x - q} ${y + q} ${x - r} ${y}Q${x - q} ${y - q} ${x} ${y - r}Z`,
    color,
  );
};
/** Stars joined by a thread of gold, in the order they are given. */
export const constellation = (
  stars: readonly (readonly [number, number, number])[],
) =>
  line(`M${stars.map(([x, y]) => `${x} ${y}`).join("L")}`, "#f2c452", 1.2) +
  stars.map(([x, y, r]) => spark(x, y, r)).join("");
/**
 * The moon at one of its phases, on (0, 0): from the new crescent, 0.2, to
 * the full moon, 1; below 0 it wanes.
 */
export const moon = (r: number, phase: number) => {
  const lit = Math.abs(phase),
    bulge = (r * (lit * 2 - 1)).toFixed(1),
    disc =
      lit === 1
        ? dot(0, 0, r, r, STARLIGHT)
        : flat(
            `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}Q${-Number(bulge) * 1.33} ${r * 0.6} ${-Number(bulge)} 0Q${-Number(bulge) * 1.33} ${-r * 0.6} 0 ${-r}Z`,
            STARLIGHT,
          );
  return group(
    dot(0, 0, r + 1.4, r + 1.4, "#e3ab37") +
      dot(0, 0, r, r, mixHex(WARE.pool, "#000000", 0.25)) +
      disc,
    phase < 0 ? "scale(-1 1)" : "",
  );
};
