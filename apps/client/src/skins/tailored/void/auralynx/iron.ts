import { fabric } from "../../fabric";
import { blackSteel } from "../../armor/steel";

/** The Spectral Warden's night-blue iron, its ghost light, its cloth. */
export const IRON = blackSteel("#6fb4ff", "#e8f6ff");
export const INK = "#070b1a";
export const QUILT = fabric("cotton", "#27345e", {
    light: "#6c86c8",
    deep: "#0a1024",
  }),
  SHROUD = fabric("cotton", "#31477f", { light: "#8fb2ee", deep: "#0d1734" });
/** Old brass: its keys, the ring they hang on. */
export const BRASS = {
  ...blackSteel("#6fb4ff", "#e8f6ff"),
  deep: "#3a2a12",
  base: "#8a6a34",
  light: "#d8b872",
  edge: "#fff0c4",
};
