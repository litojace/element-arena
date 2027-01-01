import { slungProp } from "../../../modern-designs";
import { hugged } from "../../hugged";
import { luckyEnvelope } from "../../props/lucky-envelope";
import type { Kit, TailorView } from "../../types";

const lying = (x: number, y: number, size: number, turn: number) => (k: Kit) =>
  slungProp("envelope", luckyEnvelope(k, { at: [x, y], size, turn }));
/** Lucky money for whoever wishes it a happy new year. */
export const envelope = (view: TailorView) =>
  hugged(
    view,
    {
      down: lying(100, 146, 1.06, -5),
      left: lying(77, 145, 1, -12),
    },
    16,
  );
