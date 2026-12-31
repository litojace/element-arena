import { fabric } from "../../fabric";

/** Steel-blue webbing, black neoprene, signal yellow, the champion's line. */
export const INK = "#14324a";
export const WEBBING = fabric("cotton", "#3f7ba6", {
    light: "#a8d6f2",
    deep: "#1b4060",
  }),
  NEOPRENE = fabric("cotton", "#26364a", { light: "#7f9cb8", deep: "#101a28" }),
  YELLOW = fabric("cotton", "#ffd23f", { light: "#fff4b8", deep: "#b07a12" });
export const SPARK = "#fff0a0";
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#eaf5fb", mid: "#d3e6f2", deep: "#9ec7e5", ink: INK },
};
