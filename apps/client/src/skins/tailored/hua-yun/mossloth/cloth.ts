import { fabric } from "../../fabric";

/** Mossloth's outline in this skin (hua-art.ts), and its paws. */
export const INK = "#4d5a1e";
export const PAW = {
  lit: "#ecebd6",
  mid: "#c6d887",
  deep: "#a7b76c",
  ink: INK,
};
/** The robe: silk the green of moss, bound in a darker one. */
export const MOSS = fabric("silk", "#7da24e", {
    light: "#dcf0a6",
    deep: "#3d5c24",
  }),
  PINE = fabric("silk", "#2c4a34", { light: "#86b08c", deep: "#122419" }),
  WHITE = fabric("cotton", "#fbf8ea", { light: "#ffffff", deep: "#aeb18c" }),
  OCHRE = fabric("silk", "#d9a84a", { light: "#ffeeb4", deep: "#83591c" });
export const JADE = "#7fd0a4",
  SHADE = [113, 134] as const;
