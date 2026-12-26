import { luckyEnvelope } from "../../props/lucky-envelope";
import type { TailoredLayers, TailorView } from "../../types";

/** Lucky money for whoever wishes it a happy new year, between its paws. */
export const envelope = ({ dir }: TailorView): TailoredLayers => {
  if (dir === "down")
    return {
      armL: {
        under: (k) =>
          luckyEnvelope(k, { at: [100, 146], size: 1.06, turn: -5 }),
      },
    };
  if (dir === "left")
    return {
      armR: {
        under: (k) => luckyEnvelope(k, { at: [77, 145], size: 1, turn: -12 }),
      },
    };
  return {};
};
