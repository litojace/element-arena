import { fabric } from "../../fabric";

/** The band's red, white drill, a dark felt shako, and the champion's own line. */
export const INK = "#32280a";
export const RED = fabric("cotton", "#d6363c", {
    light: "#ff9a86",
    deep: "#7a1424",
  }),
  WHITE = fabric("cotton", "#fffaf0", { light: "#ffffff", deep: "#b7a98c" }),
  FELT = fabric("cotton", "#343650", { light: "#8f93bc", deep: "#191a2c" }),
  BLUE = fabric("cotton", "#2f6fc4", { light: "#9ccbff", deep: "#173a78" });
export const GOLD = { lit: "#fff2ae", mid: "#ffc93f", deep: "#b0701a" },
  STICK = { lit: "#ffe6b8", mid: "#e0ad68" };
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#e4c675", mid: "#dab141", deep: "#ae8d33", ink: INK },
  claws: "#fbf1d6",
};
