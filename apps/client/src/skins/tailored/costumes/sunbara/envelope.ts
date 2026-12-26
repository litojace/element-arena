import { luckyEnvelope } from "../../props/lucky-envelope";
import type { TailoredLayers, TailorView } from "../../types";

/** Lucky money for whoever wishes it a happy new year, in both its paws. */
export const envelope = ({ dir }: TailorView): TailoredLayers =>
  dir === "up"
    ? {}
    : {
        body: {
          over: (k) =>
            luckyEnvelope(
              k,
              dir === "down"
                ? { at: [100, 147], size: 1.16, turn: -5 }
                : { at: [74, 146], size: 1.1, turn: -12 },
            ),
        },
      };
