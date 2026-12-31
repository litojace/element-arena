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
  // On its back: behind the body from in front, over the head from behind.
  ...(dir === "up"
    ? { scarf: { over: flags(dir) } }
    : { body: { under: flags(dir) } }),
  flame: { over: helmet[dir] },
});
