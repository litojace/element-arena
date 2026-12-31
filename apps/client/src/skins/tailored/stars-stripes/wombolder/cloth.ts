import { fabric } from "../../fabric";

/** Wombolder's outline in this skin, and its stuffs. */
export const INK = "#2c0e0e";
export const NAVY = fabric("cotton", "#27418f", {
    light: "#86a4f5",
    deep: "#111f52",
  }),
  RED = fabric("cotton", "#dc2f45", { light: "#ff9a8c", deep: "#7c0f27" }),
  WHITE = fabric("cotton", "#f7f3ea", { light: "#ffffff", deep: "#a9a6bd" });
export const GOLD = "#ffc53a";
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#d4c6c9", mid: "#c66765", deep: "#c0413d", ink: INK },
};
