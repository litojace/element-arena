import { fabric } from "../../fabric";

/** Voltkit's outline in this skin (hua-art.ts), and its paws, for the one drawn anew. */
export const INK = "#6d3331";
export const PAW = {
  lit: "#f6efe0",
  mid: "#ead9cb",
  deep: "#c79f98",
  ink: INK,
};
/** The New-Year jacket: padded cotton, scarlet as firecracker paper. */
export const SCARLET = fabric("cotton", "#d92b2b", {
    light: "#ff8d70",
    deep: "#7a1020",
  }),
  /** The shirt under it, and the turned cuffs. */
  CREAM = fabric("cotton", "#fff1d8", { deep: "#c08f6a" }),
  /** The trousers: the blue-black of the night the crackers light. */
  NIGHT = fabric("cotton", "#3b3560", { light: "#8f88c8", deep: "#1a1534" });
export const GOLD = { gold: "#f4bf45", lit: "#fff0ae", deep: "#a1300f" };
