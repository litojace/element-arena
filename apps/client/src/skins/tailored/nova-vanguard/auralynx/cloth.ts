import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** Indigo, a guard's ivory, and glass that holds every color. */
export const INK = "#1e285a";
export const INDIGO = fabric("cotton", "#3b3f8c", {
    light: "#9aa4ea",
    deep: "#191b4e",
  }),
  IVORY = fabric("cotton", "#f6f2e8", { light: "#ffffff", deep: "#a9a5cf" }),
  LILAC = fabric("silk", "#b9a4f2", { light: "#f0e6ff", deep: "#6a4fc0" });
export const PRISM = "#9cf3ff",
  CHANNEL = "#1a1c52",
  SILVER = { lit: "#ffffff", mid: "#cdd6ee", deep: "#7480b4" };
export const GLASS = { lit: "#e8fdff", mid: "#9cecff", deep: "#8a7bea" },
  ROSE = { lit: "#ffeefb", mid: "#f3b4ee", deep: "#a86fe0" };
export const PAW = { fur: FURS.auralynx };
