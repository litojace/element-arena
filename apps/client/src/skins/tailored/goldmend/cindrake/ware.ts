import { fire } from "../../../../champion-redesign/plush/materials";
import { flat, path } from "../../../../champion-redesign/kit";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";
import type { Porcelain } from "../../vestment/porcelain";
import type { Mitt } from "../../vestment/held";

/** Kilnheart: white ware under an ember glaze, straight from its own kiln. */
export const WARE: Porcelain = {
  white: "#fff6ea",
  shade: "#e3c4b0",
  glaze: "#f06a2e",
  pool: "#a22e14",
  light: "#ffd36a",
};
export const INK = "#4a1f14";
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#ffefe1", mid: "#ffd7ca", deep: "#d5a89b", ink: "#5e2316" },
};
export const IVORY = fabric("silk", "#fbead2", {
    light: "#ffffff",
    deep: "#b0805c",
  }),
  EMBER = fabric("silk", "#d6491f", { light: "#ffb27a", deep: "#6e1710" });

/** A tongue of kiln fire standing on (0, 0), 30 tall, and its white heart. */
const TONGUE = [
  "M-6.4 0Q-11.6 -9 -5.6 -17Q-3.6 -12 -.6 -11.6Q-2 -22 4.6 -30Q5.6 -21 9.4 -15.4Q12.6 -7 6.8 0Z",
  "M-3.6 0Q-6 -6 -2.4 -10Q-.4 -7.4 1.4 -7.4Q1.4 -13 3.6 -17Q7.6 -7 4 0Z",
] as const;
export const tongue = (k: Kit, name: string) =>
  path(TONGUE[0], fire(k, name, [0, -30], "#ffb648", "#e0431c")) +
  flat(TONGUE[1], "#fff3c4", 0.95);
