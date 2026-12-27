import { MIDDLE, ringEdges } from "../../props/tilted-ring";
import { woundCloth } from "../../props/wound-cloth";
import type { TailoredLayers, TailorView } from "../../types";

/**
 * A khăn đóng, the turban a man wears with the áo the, wound round the hood
 * over the dark it looks out of; the hood's tip comes up through it.
 */
const SILK = {
  lit: "#6f66a8",
  base: "#352c5c",
  deep: "#191230",
  ink: "#0f0a20",
};
const TURBAN = {
  head: "duskveil",
  brow: 64,
  nape: 74.6,
  tall: 18,
  thick: 2.2,
} as const;
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  head: {
    over: (k) =>
      woundCloth(k, "turban", {
        across: ringEdges(TURBAN, dir),
        turns: 5,
        tones: SILK,
        crossed: dir === "down" ? MIDDLE : undefined,
      }),
  },
});
