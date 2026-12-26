import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** A gardener's olive drill, washed linen, and what grows under glass. */
export const INK = "#1c2b0f";
export const OLIVE = fabric("hemp", "#566b45", {
    light: "#a9c28a",
    deep: "#2b3a24",
  }),
  LINEN = fabric("cotton", "#f1ead4", { light: "#ffffff", deep: "#a99f7c" }),
  CLAY = fabric("cotton", "#d9774a", { light: "#ffbf94", deep: "#843a20" });
export const SPROUT = "#a6ff8f",
  CHANNEL = "#1f3320",
  LEAF = { lit: "#d6ff9e", mid: "#66c04a", deep: "#2c7436" },
  STEEL = { lit: "#ffffff", mid: "#c4ccc0", deep: "#6d7a6c" };
export const PAW = { fur: FURS.terradon };
