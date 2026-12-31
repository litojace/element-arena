import { fabric } from "../../fabric";
import { blackSteel } from "../../armor/steel";

/** The Fallen Lightbringer's steel, gone brown with age, its gold light. */
export const STEEL = {
  ...blackSteel("#ffd95a", "#fff8dc"),
  deep: "#17130d",
  base: "#4b4335",
  light: "#b3a582",
  edge: "#f0e5c4",
};
/** The gold of its crown and its sun, tarnished. */
export const TARNISH = {
  ...STEEL,
  deep: "#2f2008",
  base: "#94702c",
  light: "#dcb95e",
  edge: "#fff1bd",
};
export const INK = "#0e0c08";
export const QUILT = fabric("cotton", "#3b3428", {
    light: "#8d8064",
    deep: "#120f09",
  }),
  /** What is left of its white robe. */
  RAG = fabric("cotton", "#cdbf9c", { light: "#f7eed3", deep: "#5f5236" });
