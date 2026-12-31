import { fabric } from "../../fabric";

/** Cream wool, the first orange of the morning, and cells that drink it. */
export const INK = "#5c3e06";
export const CREAM = fabric("cotton", "#fff0cf", {
    light: "#ffffff",
    deep: "#c49a5c",
  }),
  DAWN = fabric("cotton", "#ff9a4a", { light: "#ffd9a0", deep: "#b8501c" }),
  CELL = fabric("silk", "#3f4fa8", { light: "#a9c4ff", deep: "#1e2560" });
export const SUN = { heart: "#ffe066", edge: "#ff9a2e", ground: "#a84f16" },
  GOLD = { lit: "#fff3b8", mid: "#f5bd45", deep: "#a86a18" };
/** How far down the shade of its head falls. */
export const SHADE = [112, 128] as [number, number];
