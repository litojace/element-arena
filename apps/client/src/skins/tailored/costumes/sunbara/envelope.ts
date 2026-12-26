import { luckyEnvelope } from "../../props/lucky-envelope";
import type { Piece, TailoredLayers, TailorView } from "../../types";

/**
 * Lucky money for whoever wishes it a happy new year. From the front it is in
 * the paw that doesn't strike, and goes with it.
 */
export const envelope = ({ dir, arms }: TailorView): TailoredLayers =>
  dir === "down" && arms === "rest"
    ? {
        armL: {
          under: (k) =>
            luckyEnvelope(k, { at: [100, 146], size: 1.06, turn: -5 }),
        },
      }
    : {};
/** In profile that paw is behind the robe: the envelope lies against it. */
export const envelopeInProfile: Piece = (k) =>
  luckyEnvelope(k, { at: [77, 145], size: 1, turn: -12 });
