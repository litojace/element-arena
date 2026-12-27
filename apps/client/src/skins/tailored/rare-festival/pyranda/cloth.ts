import { fabric } from "../../fabric";

/** Pyranda's outline in this skin. */
export const INK = "#4a1a12";
/** The coat, its stripes and its collar; the paper of the hat. */
export const CREAM = fabric("cotton", "#fff3e0", {
    light: "#ffffff",
    deep: "#c79a80",
  }),
  STRIPE = fabric("cotton", "#d9483a", { light: "#ff9c80", deep: "#8a2019" }),
  PAPER = fabric("cotton", "#fbf6e6", { light: "#ffffff", deep: "#b5a88c" });
