import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** Racing white, carbon, and a lane of light. */
export const INK = "#1c494c";
export const WHITE = fabric("cotton", "#f4fafb", {
    light: "#ffffff",
    deep: "#94b4bf",
  }),
  CARBON = fabric("cotton", "#2c3440", { light: "#8ba0b4", deep: "#141920" }),
  FLAME = fabric("cotton", "#ff7a4a", { light: "#ffc79a", deep: "#b0391d" });
export const LANE = "#7ff3ff",
  CHANNEL = "#123840",
  SILVER = { lit: "#ffffff", mid: "#c9d8de", deep: "#6d8792" };
export const PAW = { fur: FURS.coilemur };
