import { fabric } from "../../fabric";
import type { WaterTones } from "../../props/standing-water";

/** Terradon's outline in this skin. */
export const INK = "#382c0b";
/** Its paw and claws, as its own arms are painted. */
export const PAW = {
  fur: { lit: "#cbe3c0", mid: "#b8ddb1", deep: "#8fae86", ink: INK },
  claws: "#87681c",
};
/** The gown: navy brocade, bluer than the black of a scholar's. */
export const NAVY = fabric("silk", "#2b4590", {
    light: "#8fb0f0",
    deep: "#141c4a",
  }),
  /** The white tunic and trousers under it. */
  WHITE = fabric("cotton", "#eef2ea", { light: "#ffffff", deep: "#8f9cab" }),
  /** Where the sleeves turn back. */
  GOLD = fabric("silk", "#e9b740", { light: "#fff1a8", deep: "#8f5f16" });
export const THREAD = "#ffe08a";
/** The lake at its hem: blues and jade between gold, and jade peaks. */
export const LAKE: WaterTones = {
  stripes: ["#3f7fd6", "#f4fbff", "#2fb0a4", THREAD, "#1f4fa8"],
  rock: fabric("silk", "#2f9f88", { light: "#a9f2d6", deep: "#0f4a52" }),
  foam: "#f4fbff",
  thread: THREAD,
  shade: NAVY.deep,
};
/** How far down the head shades gown and sleeves. */
export const SHADE = [112, 130] as const;
