import { fabric } from "../../fabric";

/** Shadopus's outline in this skin. */
export const INK = "#0b0e06";
/** A poor scholar's coat: hemp, washed and mended until its gray went warm. */
export const HEMP = fabric("hemp", "#d8ccae", {
    light: "#fbf5e0",
    deep: "#8b7a58",
  }),
  /** What it was patched with. */
  INDIGO = fabric("hemp", "#6f86ad", { light: "#b9cdec", deep: "#33456b" }),
  RUST = fabric("hemp", "#c17b52", { light: "#f0b98d", deep: "#713a22" }),
  WHITE = fabric("cotton", "#f3efe2", { light: "#ffffff", deep: "#a39a83" });
export const HEAD = "#78a33e";
export const SHADE = [114, 134] as const;
