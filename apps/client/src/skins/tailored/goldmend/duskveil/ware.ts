import { line } from "../../../../champion-redesign/kit";
import { fabric } from "../../fabric";
import type { Porcelain } from "../../vestment/porcelain";

/** Crescent Vessel: moon-white ware under a night-blue glaze. */
export const WARE: Porcelain = {
  white: "#fcfaff",
  shade: "#cdc5ec",
  glaze: "#4c5ccc",
  pool: "#1b2168",
  light: "#b4fff0",
};
export const INK = "#1c1440";
export const MOONLIT = fabric("silk", "#f0eafc", {
    light: "#ffffff",
    deep: "#8f82c4",
  }),
  NIGHT = fabric("silk", "#2c3796", { light: "#97a4ff", deep: "#0e1246" });
/** Four-pointed stars in gold thread: [x, y, r]. */
export const stars = (
  at: readonly (readonly [number, number, number])[],
  color = "#ffd86f",
) =>
  at
    .map(([x, y, r]) => {
      const q = (r * 0.22).toFixed(2);
      return `<path transform="translate(${x} ${y})" d="M0 ${-r}Q${q} -${q} ${r} 0Q${q} ${q} 0 ${r}Q-${q} ${q} ${-r} 0Q-${q} -${q} 0 ${-r}Z" fill="${color}" stroke="none"/>`;
    })
    .join("");
/** The sea of night, in white thread. */
export const waves = (d: string) => line(d, "#ffffff", 1.7, 0.9);
