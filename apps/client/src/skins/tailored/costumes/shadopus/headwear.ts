import type { TailoredLayers, TailorView } from "../../types";
import { facePaint } from "./face-paint";
import { flags } from "./flags";
import { helmet } from "./helmet";

/** Its mask's loose ends are tucked away under the helmet. */
const HEAD: Record<"down" | "left", string> = {
  down: "M56 0H220V200H56Z",
  left: "M-20 0H143V200H-20Z",
};
/** What the general wears on its head and carries on its back. */
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  ...(dir !== "up" && {
    head: { keep: HEAD[dir], over: () => facePaint(dir) },
  }),
  // From behind, the flags on the back lie over the head too.
  [dir === "up" ? "scarf" : "backpiece"]: { over: flags(dir) },
  flame: { over: helmet[dir] },
});
