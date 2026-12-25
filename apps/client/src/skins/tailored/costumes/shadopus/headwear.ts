import type { TailoredLayers, TailorView } from "../../types";
import { facePaint } from "./face-paint";
import { flags } from "./flags";
import { helmet } from "./helmet";

/** What the general wears on its head and carries on its back. */
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  ...(dir !== "up" && { head: { over: () => facePaint(dir) } }),
  // From behind, the flags on the back lie over the head too.
  [dir === "up" ? "scarf" : "backpiece"]: { over: flags(dir) },
  flame: { over: helmet[dir] },
});
