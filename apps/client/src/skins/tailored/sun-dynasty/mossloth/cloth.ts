import { fabric } from "../../fabric";

/** Mossloth's outline in this skin (sun-art.ts), and its paws. */
export const INK = "#331115";
export const PAW = {
  lit: "#e6a8ac",
  mid: "#cb616c",
  deep: "#8e3c48",
  ink: INK,
};
/** The pink of stone flowers in the sand. */
export const ROSE = fabric("cotton", "#fbb8a2", {
  light: "#fff0e4",
  deep: "#c06460",
});
export const PLUMES = [
  { lit: "#ffffff", base: "#fff6e4", deep: "#d8b48c", quill: "#c98a3c" },
  { lit: "#a6f2e6", base: "#35bdb0", deep: "#12706e", quill: "#eafff8" },
] as const;
