import { fabric } from "../../fabric";
import { blackSteel } from "../../armor/steel";

/** The Void Inquisitor's steel, its rose light, its robe, its book's leather. */
export const IRON = blackSteel("#ff4fd2", "#ffd2f4");
export const INK = "#0e0716";
export const QUILT = fabric("cotton", "#4b2450", {
    light: "#a765ae",
    deep: "#170a1e",
  }),
  ROBE = fabric("silk", "#5a1c5c", { light: "#c264bd", deep: "#1d0823" }),
  LEATHER = fabric("cotton", "#6a2148", { light: "#c0628f", deep: "#250a1c" });
/** Old paper. */
export const PAGE = { light: "#f3e6d4", deep: "#a98a86" };
