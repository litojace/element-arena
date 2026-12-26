import { fabric } from "../../fabric";

/** Oiled sea-green cloth lined in pale yellow, rope, the champion's own line. */
export const INK = "#155848";
export const OILCLOTH = fabric("silk", "#1f8571", {
    light: "#9ff0d4",
    deep: "#0b4240",
  }),
  LINING = fabric("cotton", "#fff17a", { light: "#fffcd8", deep: "#c0a02c" }),
  SUIT = fabric("cotton", "#12574f", { light: "#5fb9a4", deep: "#072f33" });
export const ROPE = "#e9c98d",
  PLANKTON = "#c8ff8a";
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#e0f8f2", mid: "#90e6d1", deep: "#5ebda6", ink: INK },
};
