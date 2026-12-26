import { khanDong } from "../../props/khan-dong";
import type { TailoredLayers, TailorView } from "../../types";

/** The musician's khăn đóng, in brown silk. */
const BROWN = {
  lit: "#b27a52",
  base: "#5e3220",
  deep: "#2b130d",
  ink: "#1a0a08",
};
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  head: { over: (k) => khanDong(k, dir, BROWN) },
});
