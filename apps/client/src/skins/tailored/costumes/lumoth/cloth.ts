import { fabric } from "../../fabric";
import type { WaterTones } from "../../props/standing-water";

/** Lumoth's outline in this skin. */
export const INK = "#4a2a12";
/** The robe in the gold of an empress, woven thin (sa). */
export const GOLD = fabric("silk", "#f2bc34", {
    light: "#fff0a2",
    deep: "#b96e18",
  }),
  /** Its broad collar, the strips that hang from it and the sleeves' ends. */
  JADE = fabric("silk", "#1f8f86", { light: "#a2f0d8", deep: "#0d4550" }),
  /** The plain white worn under it. */
  WHITE = fabric("silk", "#f8f1e2", { light: "#ffffff", deep: "#b09a92" });
export const THREAD = "#ffe59a",
  RED = "#dc3b2a",
  RED_DEEP = "#8f1a1c",
  CREAM = "#fff6dc",
  SKY = "#3f8fd0";
/** The five colors of water round its hem, and the jade peaks in it. */
export const WATER: WaterTones = {
  stripes: [JADE.base, CREAM, SKY, THREAD, RED],
  rock: JADE,
  foam: CREAM,
  thread: THREAD,
  shade: GOLD.deep,
};
/** How far down the head shades robe and sleeves. */
export const SHADE = [110, 128] as const;
