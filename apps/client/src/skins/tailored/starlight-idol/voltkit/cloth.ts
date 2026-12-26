import { fabric } from "../../fabric";

export const INK = "#591114";
/** Black leather, a white tee and dark jeans. */
export const LEATHER = fabric("hemp", "#34313f", {
    light: "#b4aec8",
    deep: "#0f0c16",
  }),
  TEE = fabric("cotton", "#fbf6f2", { light: "#ffffff", deep: "#b69aa6" }),
  JEANS = fabric("cotton", "#3a4266", { light: "#8f9cd0", deep: "#191d38" });
export const PINK = { lit: "#ffc0d8", mid: "#ff4f8a", deep: "#b01c5c" },
  STEEL = "#e3e6f0",
  RED = "#c8323a";
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#f7cbcc", mid: "#ed8488", deep: "#e75e63", ink: INK },
};
