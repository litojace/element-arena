import { fabric } from "../../fabric";

export const INK = "#460f17";
/** Black leather, washed denim, and the white tee under the jacket. */
export const LEATHER = fabric("hemp", "#3a3449", {
    light: "#b9b4d6",
    deep: "#100c18",
  }),
  DENIM = fabric("cotton", "#4a78b8", { light: "#a9ccf0", deep: "#22386e" }),
  TEE = fabric("cotton", "#fff6ea", { light: "#ffffff", deep: "#b79a9c" });
export const FLAME = { hot: "#ffe25a", mid: "#ff9a1f", deep: "#e8431f" },
  STEEL = "#dfe5f0";
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#f0c59d", mid: "#e77e7d", deep: "#e2586b", ink: INK },
};
