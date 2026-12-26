import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** Moss quilting, waxed leaves, and sap that glows where they are cut. */
export const INK = "#0a1e15";
export const MOSS = fabric("cotton", "#3f6b4a", {
    light: "#a4d8a0",
    deep: "#1b3a28",
  }),
  BARK = fabric("hemp", "#a87848", { light: "#eec48e", deep: "#5c3a1e" });
export const LEAF = { lit: "#dcff9e", mid: "#8fd456", deep: "#3f8a3c" },
  SAP = "#d6ff8a",
  CHANNEL = "#16341f";
export const PAW = { fur: FURS.pangrove, claws: "#fbf1d6" };
