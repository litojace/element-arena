import { fabric } from "../../fabric";
import type { Glassy } from "../../nova-vanguard/kit/crystal";

/** The court's midnight velvet: bluer and darker than the fur it lies on. */
export const VELVET = fabric("velvet", "#26397f", {
  light: "#8fb0fb",
  deep: "#0b1236",
});
/** What binds its edges, and the diadems: silver with gold in it. */
export const EDGE = fabric("silk", "#e6d8a6", {
  light: "#fffbe8",
  deep: "#87734a",
});
/** The pale thread of a constellation. */
export const THREAD = "#f2f5ff";
/** The champions' own line under this skin's tint. */
export const INK = "#141338";
/** Clear cut crystal. */
export const CRYSTAL: Glassy = {
  lit: "#f6fbff",
  mid: "#bcdcf8",
  deep: "#6d8fd0",
};
