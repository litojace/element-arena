import { fabric } from "../../fabric";

/** Garden canvas, a cream shirt, a plaited hat, and the champion's own line. */
export const INK = "#272e0b";
export const CREAM = fabric("cotton", "#fbf2dc", {
    light: "#ffffff",
    deep: "#b9a67c",
  }),
  CANVAS = fabric("cotton", "#3f7d46", { light: "#a4d88e", deep: "#1c4527" }),
  STRAW = fabric("cotton", "#f0cd84", { light: "#fff2c8", deep: "#a86f2e" }),
  RED = fabric("cotton", "#d8433c", { light: "#ff9d86", deep: "#7f1d22" });
export const BRASS = "#ffcb52",
  SPROUT = "#86d94c",
  /** The enamel of its watering can. */
  ENAMEL = { lit: "#c9f0ff", mid: "#5bb6e0", deep: "#23689a" };
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#bbd556", mid: "#accb32", deep: "#89a228", ink: INK },
  claws: "#efe3bd",
};
