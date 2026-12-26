import { fabric } from "../../fabric";

/** Wombolder's outline in this skin (hua-art.ts), and its paws. */
export const INK = "#220d20";
export const PAW = {
  lit: "#dbc6c6",
  mid: "#ae45a5",
  deep: "#8a3682",
  ink: INK,
};
/** The coat: Song silk, a deep magenta. */
export const MAGENTA = fabric("silk", "#c2367e", {
    light: "#ff9ec6",
    deep: "#6b1348",
  }),
  WHITE = fabric("cotton", "#f8f0e4", { light: "#ffffff", deep: "#a994a4" }),
  /** The headscarf, and the boots. */
  BLACK = fabric("silk", "#3a3148", { light: "#988cae", deep: "#15101e" });
export const GOLD = { lit: "#ffeaa6", base: "#eab542", deep: "#8f5a18" },
  SHADE = [112, 134] as const;
