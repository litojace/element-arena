import { fabric } from "../../fabric";

/** The council's navy, its gold and its red, and the champion's own line. */
export const INK = "#05080f";
export const NAVY = fabric("cotton", "#2a3778", {
    light: "#8296e6",
    deep: "#131a44",
  }),
  SHIRT_WHITE = fabric("cotton", "#fbfaf6", {
    light: "#ffffff",
    deep: "#a7b0c8",
  }),
  RED = fabric("silk", "#e0364a", { light: "#ffa79c", deep: "#861730" }),
  GRAY = fabric("cotton", "#8d95ad", { light: "#d5dbea", deep: "#4c536c" });
export const GOLD = { lit: "#fff2b0", mid: "#ffce3d", deep: "#a8701a" },
  WOOD = { lit: "#e8a868", mid: "#a5602f", deep: "#5e2f16" };
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#5278c6", mid: "#325eb8", deep: "#26488c", ink: INK },
};
