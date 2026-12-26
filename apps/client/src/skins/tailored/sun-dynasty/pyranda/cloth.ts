import { fabric } from "../../fabric";

/** Pyranda's outline in this skin (sun-art.ts). */
export const INK = "#382906";
export const TEAL = fabric("silk", "#12857c", {
    light: "#7fe6d0",
    deep: "#063c44",
  }),
  SCARF = fabric("cotton", "#e0492f", { light: "#ffa07c", deep: "#7e1a18" });
/** What is in the pouches: saffron, mint, cumin. */
export const SPICES = ["#ffb52e", "#8fd05a", "#e98a4c"] as const;
export const FRUIT = { lit: "#ff8a7a", base: "#d3263a", deep: "#7a0f2a" };
