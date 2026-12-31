import { flat, line } from "../../../../champion-redesign/kit";
import { fabric } from "../../fabric";
import { blackSteel } from "../../armor/steel";
import type { Kit } from "../../types";

/** The Rift Duelist's blue-black steel, the violet of a rift, its two silks. */
export const STEEL = blackSteel("#c86bff", "#f8e4ff");
export const INK = "#0b0614";
export const DOUBLET = fabric("silk", "#2c2140", {
  light: "#75609c",
  deep: "#0d0718",
});
export const CLOAK = fabric("silk", "#35194f", {
  light: "#8f5cc4",
  deep: "#12071f",
});
export const LINING = fabric("silk", "#a24be0", {
  light: "#ecc0ff",
  deep: "#4a1680",
});
/** What one sees through a cut in the air: deep violet, a few far stars. */
export const beyond = (
  k: Kit,
  name: string,
  d: string,
  [x, y, r]: readonly [number, number, number],
) =>
  flat(
    d,
    k.radial(
      name,
      [x, y, r],
      [
        [0, "#8f3fe0"],
        [0.55, "#3d1470"],
        [1, "#13062a"],
      ],
    ),
  ) + line(d, STEEL.hot, 2.2);
/** Its sign, a keyhole round (0, 0): every cut it makes is a door. */
export const KEYHOLE =
  "M0 -10Q7 -10 7 -3.4Q7 0.6 3.6 2.6L6 12H-6L-3.6 2.6Q-7 0.6 -7 -3.4Q-7 -10 0 -10Z";
