import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** Pressed white, midnight navy, one red scarf, and moonlight in canvas. */
export const INK = "#2a0f2b";
export const WHITE = fabric("cotton", "#fdfdff", {
    light: "#ffffff",
    deep: "#aeb2d6",
  }),
  NAVY = fabric("cotton", "#2c3c78", { light: "#94a9ea", deep: "#131c44" }),
  RED = fabric("silk", "#e0394a", { light: "#ffa79e", deep: "#861326" }),
  WOOD = fabric("cotton", "#9a6238", { light: "#e4b27c", deep: "#4e2a12" });
export const MOON = { lit: "#ffffff", mid: "#fff3b8", deep: "#e9bd5c" };
export const MITT = FURS.astrabun;
