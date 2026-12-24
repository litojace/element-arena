/**
 * Astrabun's mortar (chapter 4, "Pound Through the Night"): a plain shape
 * until chapter 4 draws it, in this file.
 */
import { BATTLE_GROUND_FLAT } from "../../ground";
import type { BodyDrawing } from "./body-drawing";

export const MORTAR_BODY: BodyDrawing = {
  prepare() {},
  ready: () => true,
  draw({ ground, layerAt, x, y }) {
    ground
      .fillStyle(0x081f19, 0.45)
      .fillEllipse(x, y + 20, 64, 64 * BATTLE_GROUND_FLAT);
    layerAt("mortar", y)
      .fillStyle(0xc8955a, 1)
      .fillRect(x - 24, y - 16, 48, 34);
  },
};
