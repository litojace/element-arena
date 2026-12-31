import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import type { Kit, TailorView } from "../../types";
import { chima, goldLeaf } from "../chima";
import { goreum, jeogori, sideOf, type Side } from "../jeogori";
import { CRIMSON, GOLD, INK, JADE, SHADE } from "./cloth";

/**
 * A dancer of the fan dance: a dangui, the court jacket whose two long tails
 * end in a curve like a boat's, over a full red skirt, gold leaf on both.
 */
/** The jacket's hem: high at the hips, its corners out, low before and behind. */
const HEM: Record<Side, string> = {
  front:
    "M72 138Q70 146 62.6 149.4Q78 162 100 162Q122 162 137.4 149.4Q130 146 128 138",
  side: "M75 138Q73 150 67 156Q82 162 93 157Q101 152 104.4 143.6Q108 152 116 157Q127 161.4 138 155Q131 149 128.4 138",
};
/** Its gold band: the hem's own run, a little above it. */
const BAND: Record<Side, readonly (readonly Pt[])[]> = {
  front: [
    [
      [64, 146.8],
      [80, 154.4],
      [100, 157.2],
      [120, 154.4],
      [136, 146.8],
    ],
  ],
  side: [
    [
      [70, 152.6],
      [84, 154.2],
      [95, 149],
      [102, 141.6],
    ],
    [
      [106.6, 141.6],
      [114, 149],
      [125, 154.2],
      [136, 151.4],
    ],
  ],
};
const printed = (on: Drape, side: Side) =>
  BAND[side].map((run) => line(smooth(run, false), GOLD.base, 1.5)).join("") +
  flat(
    [-0.72, -0.36, 0.36, 0.72]
      .map((u) => goldLeaf(on.spot(u, 138), 3))
      .join("") +
      (side === "front"
        ? goldLeaf(on.spot(0, 146.4), 3) + goldLeaf(on.spot(0.6, 121), 2.4)
        : ""),
    GOLD.lit,
  );
const jacket = jeogori({
  cloth: JADE,
  collar: CRIMSON,
  ink: INK,
  shade: SHADE,
  foot: 152,
  hemmed: HEM,
  woven: (_, on, dir) => printed(on, sideOf(dir)),
});
/** Its ribbons, longer than a jacket's, down over the skirt. */
const TIED = {
  down: { at: [89.4, 133], loop: 0.9 },
  left: { at: [80, 134.6], loop: 0.7 },
  right: { at: [95.8, 134.6], loop: -0.6 },
} as const;
export const dress = (view: TailorView) => (k: Kit) => {
  const { dir, facing } = view,
    tied = facing === "up" ? undefined : TIED[facing];
  return (
    chima(k, dir, { cloth: CRIMSON, from: 136, gold: GOLD }) +
    jacket(view)(k) +
    (tied ? goreum(k, [...tied.at], tied.loop, CRIMSON, 28) : "")
  );
};
