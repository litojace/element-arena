import { fabric } from "../../fabric";

/** Sunbara's outline in this skin. */
export const INK = "#4a181f";
/** The robe, in the red of a new year. */
export const RED = fabric("silk", "#d21a30", {
    light: "#ff9272",
    deep: "#72091f",
  }),
  /** The plain white worn under it. */
  WHITE = fabric("silk", "#fbf3e4", { light: "#ffffff", deep: "#b7908c" }),
  /** The sleeves' ends and the hem. */
  GOLD = fabric("silk", "#f0b93a", { light: "#fff2ac", deep: "#96560f" });
/** How far down the head shades robe and sleeves. */
export const SHADE = [114, 134] as const;
