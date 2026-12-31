import { fabric } from "../../fabric";
import { FURS } from "../props/furs";

export const INK = FURS.sunbara.ink;
export const TERRA = fabric("cotton", "#9c3a2a", {
    light: "#e89a7c",
    deep: "#541612",
  }),
  ORANGE = fabric("cotton", "#ff9a2e", { light: "#ffe0a0", deep: "#b4500e" }),
  GOLD = fabric("silk", "#ffcf4e", { light: "#fff6c4", deep: "#a86a16" });
/** How far down the head shades it. */
export const SHADE = [112, 134] as const;
