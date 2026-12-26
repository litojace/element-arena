import { fabric } from "../../fabric";

/** Woven kelp, its amber floats, and the champion's own line. */
export const INK = "#124820";
export const KELP = fabric("hemp", "#6b7a2a", {
    light: "#c6cf6a",
    deep: "#343f12",
  }),
  DARK = fabric("hemp", "#3f5a2c", { light: "#8fae58", deep: "#1c3014" });
export const FLOAT = { lit: "#fff0a6", mid: "#e0a93a", deep: "#8a5a18" },
  WINDOW = "#ffd23f";
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#7adf92", mid: "#48d369", deep: "#3aaf56", ink: INK },
  claws: "#fbf1d6",
};
