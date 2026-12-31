import { fabric } from "../../fabric";

/** A space suit's white, the blue of its trim, and the champion's own line. */
export const INK = "#2a2f5f";
export const WHITE = fabric("cotton", "#f4f6fc", {
    light: "#ffffff",
    deep: "#9aa4cf",
  }),
  BLUE = fabric("cotton", "#3f6fe0", { light: "#a3c8ff", deep: "#1f2f86" });
export const RED = "#e8434b",
  GOLD = "#ffc93a",
  STEEL = "#c9d2e6";
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#dfd4d4", mid: "#acabd5", deep: "#9095d5", ink: INK },
};
