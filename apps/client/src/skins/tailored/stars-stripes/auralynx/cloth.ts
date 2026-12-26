import { fabric } from "../../fabric";

export const INK = "#250f2c";
export const CREAM = fabric("cotton", "#fff1d6", {
    light: "#ffffff",
    deep: "#bd9a96",
  }),
  PLUM = fabric("silk", "#6d2a78", { light: "#d38be0", deep: "#33103f" }),
  NIGHT = fabric("cotton", "#3a3350", { light: "#8f88b5", deep: "#191428" }),
  RED = fabric("silk", "#e0313f", { light: "#ff9a8c", deep: "#7c0f27" });
export const GOLD = { lit: "#fff0a8", mid: "#ffc23a", deep: "#b86f12" };
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#e5c3b4", mid: "#cf92ca", deep: "#c172d9", ink: INK },
};
