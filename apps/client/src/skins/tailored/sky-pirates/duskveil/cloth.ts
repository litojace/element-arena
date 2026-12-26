import { fabric } from "../../fabric";
import type { LampLight } from "../kit/lantern";

/** An old sail, weed-green felt, rope, and the light that haunts them. */
export const INK = "#0e3023";
export const SAIL = fabric("hemp", "#e9ead2", {
    light: "#ffffff",
    deep: "#8d9f8c",
  }),
  PATCH = fabric("cotton", "#5c9a86", { light: "#bdeed8", deep: "#28594c" }),
  FELT = fabric("cotton", "#2b5348", { light: "#86bba6", deep: "#10261f" }),
  ROPE = fabric("cotton", "#cfa468", { light: "#f7dfae", deep: "#7c5527" });
export const GHOST = "#86ffd2";
export const LAMP: LampLight = {
  glow: GHOST,
  glass: ["#f4fff8", "#b9ffe2", "#48d8a4"],
  flame: "#20b98a",
};
