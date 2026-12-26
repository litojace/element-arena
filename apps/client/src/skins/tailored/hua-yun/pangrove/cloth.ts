import type { ClosedPaw } from "../../closed-paw";
import { fabric } from "../../fabric";

/** Pangrove's outline in this skin (hua-art.ts), and its paws. */
export const INK = "#190f05";
export const PAW: Pick<ClosedPaw, "fur"> = {
  fur: { lit: "#e2d3a4", mid: "#d49c55", deep: "#a6611c", ink: INK },
};
export const AMBER = fabric("cotton", "#f0c767", {
    light: "#fff3c4",
    deep: "#a1692a",
  }),
  TEA = fabric("cotton", "#4f8f45", { light: "#b7e08b", deep: "#214b26" }),
  INDIGO = fabric("cotton", "#3d5f94", { light: "#9dbde8", deep: "#1b2f55" }),
  WHITE = fabric("cotton", "#fbf4e2", { light: "#ffffff", deep: "#b7a27c" });
export const BAMBOO = { lit: "#fff2c8", base: "#e6c27c", deep: "#97683a" };
export const SHADE = [112, 133] as const;
