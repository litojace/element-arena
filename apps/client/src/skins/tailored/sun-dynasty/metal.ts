import { mixHex } from "../../../champion-markings";
import { fabric } from "../fabric";

/** The court's materials: polished gold, and the stones and glazes set in it. */
export const GOLD = { lit: "#ffeeb0", base: "#f2b632", deep: "#a0620f" };
/** Gold as a cloth's light falls on it, for bands and plates. */
export const GILT = fabric("silk", GOLD.base, {
  light: GOLD.lit,
  deep: GOLD.deep,
});
export const LAPIS = "#2450b8",
  TURQUOISE = "#2fbfb4",
  CARNELIAN = "#e0492f",
  CREAM = "#fff3d6";
/** Undyed linen, bleached in the sun. */
export const LINEN = fabric("cotton", "#fbf1dc", {
  light: "#ffffff",
  deep: "#cfb68e",
});
/** A stone's lit and shaded sides. */
export const facets = (color: string) => ({
  lit: mixHex(color, "#ffffff", 0.6),
  deep: mixHex(color, "#1a0e2c", 0.45),
});
