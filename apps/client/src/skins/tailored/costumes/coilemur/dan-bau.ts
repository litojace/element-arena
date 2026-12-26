import type { RedesignView } from "../../../../champion-redesign/registry";
import { danBau, type DanBau } from "../../props/dan-bau";
import type { TailoredLayers, TailorView } from "../../types";

/** Before it, under both paws, as it is played. */
const HELD: Record<RedesignView, DanBau> = {
  down: { foot: [51, 146], lean: 3 },
  left: { foot: [54, 144], lean: 8, seen: 0.56 },
  up: { foot: [149, 146], lean: 3, turned: true },
};
export const instrument = ({ dir }: TailorView): TailoredLayers => ({
  body: {
    [dir === "up" ? "under" : "over"]: (k: never) => danBau(k, HELD[dir]),
  },
});
