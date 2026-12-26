import { fabric } from "../../fabric";

/** Amber oilskin, the ring's red and white, navy, the champion's own line. */
export const INK = "#472c11";
export const OILSKIN = fabric("silk", "#f3a51f", {
    light: "#ffe79a",
    deep: "#a55a0c",
  }),
  RED = fabric("cotton", "#e8443a", { light: "#ffa08c", deep: "#8c1a1e" }),
  WHITE = fabric("cotton", "#fff8ea", { light: "#ffffff", deep: "#b9a68c" }),
  NAVY = fabric("cotton", "#24406e", { light: "#86a8da", deep: "#101f3c" });
export const LAMP = "#ff8a6a";
/** How far down the head shades coat and sleeves. */
export const SHADE = [116, 132] as const;
