import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** Flannel stripes, a mustard waistcoat, a red nightcap, warm cocoa. */
export const INK = "#40232d";
export const FLANNEL = fabric("cotton", "#fff8ec", {
    light: "#ffffff",
    deep: "#c4aeb4",
  }),
  MUSTARD = fabric("cotton", "#d99a35", { light: "#ffe39c", deep: "#80500f" }),
  RED = fabric("cotton", "#d83a40", { light: "#ff9f92", deep: "#7e1628" }),
  NIGHT = fabric("cotton", "#34406e", { light: "#9aa9e6", deep: "#161c3a" }),
  CANVAS = fabric("hemp", "#e9d3a2", { light: "#fff8dc", deep: "#9a7a44" });
export const STRIPE = "#6f8fc8",
  WOOL = { ink: INK, base: "#fff8ec", shade: "#d3b9b4" },
  ROPE = { lit: "#fff0c8", mid: "#dcb877", deep: "#94692f" };
export const PAW = { fur: FURS.mossloth, claws: "#fffaf0" };
