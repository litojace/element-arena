import { khanDong } from "../../props/khan-dong";
import type { TailoredLayers, TailorView } from "../../types";

/** A mandarin's khăn đóng; its flower comes up through the open crown. */
const NAVY = {
  lit: "#7387c4",
  base: "#26305e",
  deep: "#0e1330",
  ink: "#070a1c",
};
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  // Over the foot of its flower, which stands inside the ring.
  flame: { over: (k) => khanDong(k, dir, NAVY) },
});
