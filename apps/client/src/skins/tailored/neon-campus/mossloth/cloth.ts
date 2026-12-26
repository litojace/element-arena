import { fabric } from "../../fabric";

/** Brushed flannel in sleepy blues, and the champion's own line. */
export const INK = "#235536";
export const FLANNEL = fabric("cotton", "#a3c2f2", {
    light: "#eaf3ff",
    deep: "#5674b4",
  }),
  CAP = fabric("cotton", "#5a7ab8", { light: "#b4cdf6", deep: "#2c4580" }),
  WOOL = fabric("cotton", "#fffaf0", { light: "#ffffff", deep: "#b9b2c8" }),
  LINEN = fabric("cotton", "#dbe8ff", { light: "#ffffff", deep: "#8ea6d6" });
export const PIPING = "#3f5fa4",
  MOON = "#ffdc5e";

/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#9fdcb9", mid: "#8fd3ac", deep: "#6fb48e", ink: INK },
  claws: "#fbf1d6",
};
