import { fabric } from "../../fabric";

/** Coilemur's outline in this skin. */
export const INK = "#07071a";
/** The dancer's jacket, and its red sash and bands. */
export const GREEN = fabric("silk", "#2c9a63", {
    light: "#a6f0b8",
    deep: "#11513a",
  }),
  RED = fabric("silk", "#e0403a", { light: "#ffa28a", deep: "#84182a" }),
  YELLOW = fabric("silk", "#f5c443", { light: "#fff3b0", deep: "#a86d18" }),
  WHITE = fabric("cotton", "#fbf8f1", { light: "#ffffff", deep: "#aaa9bd" });
export const BRASS = { lit: "#fff3b4", base: "#f0b93a", deep: "#94590f" };
export const SHADE = [112, 134] as const;
