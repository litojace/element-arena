import { fabric } from "../../fabric";

/** Sunbara's outline in this skin (hua-art.ts). */
export const INK = "#0e0706";
/** The long gown: old-gold silk. */
export const GOLD = fabric("silk", "#e6ae3e", {
    light: "#ffeba6",
    deep: "#8f5614",
  }),
  /** The sleeveless jacket over it. */
  RED = fabric("silk", "#cf2a2a", { light: "#ff8468", deep: "#720f1c" }),
  WHITE = fabric("cotton", "#fbf3e0", { light: "#ffffff", deep: "#b49c78" }),
  BLACK = fabric("silk", "#352c3c", { light: "#8f829c", deep: "#130d18" });
export const SHADE = [114, 134] as const;
