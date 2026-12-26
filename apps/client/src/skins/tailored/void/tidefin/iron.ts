import { fabric } from "../../fabric";
import { blackSteel } from "../../armor/steel";

/** The Abyssal Reaver's steel, its deep-sea light, the diver's canvas, kelp. */
export const IRON = blackSteel("#2ef2d0", "#d6fff6");
export const INK = "#04100f";
export const CANVAS = fabric("cotton", "#1e5a5c", {
    light: "#62aaa6",
    deep: "#08262a",
  }),
  KELP = fabric("cotton", "#2c6b4a", { light: "#79c48c", deep: "#0c2c26" });
/** What has grown on it, and what is left of what it hunted. */
export const SHELL = { light: "#f2ead6", mid: "#b9b49c", deep: "#5f6d66" },
  IVORY = { light: "#f6f0dc", mid: "#cdc4a4", deep: "#6f745f" };
