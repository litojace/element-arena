import { fabric } from "../../fabric";

/** Lumoth's paws in this skin are paler than its coat: for the one drawn anew. */
export const PAW = {
  lit: "#c3d3a6",
  mid: "#9fa9a4",
  deep: "#6c6fa0",
  ink: "#050410",
};
export const INK = "#0b0820";
/** The yukata: one layer of cotton, dyed navy, its pattern left white. */
export const NAVY = fabric("cotton", "#1d2c66", {
    light: "#7f9be8",
    deep: "#0a1030",
  }),
  WHITE = fabric("cotton", "#eef3ff", { light: "#ffffff", deep: "#8a97c8" }),
  /** The half-width obi. */
  STRAW = fabric("cotton", "#f4d06a", { light: "#fff6c8", deep: "#a8741a" });
export const RED = "#e8534a",
  REED = "#9fd6b4",
  STREAM = "#5f86d8",
  FIREFLY = "#e6ff7a";
export const SHADE = [112, 134] as const;
