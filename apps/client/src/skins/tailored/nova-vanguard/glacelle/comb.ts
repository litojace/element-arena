import { edgeOn } from "../../props/edge-on";
import { group, line, path, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { shard } from "../kit/crystal";
import { corpsStar } from "../kit/light";
import { CHANNEL, GLASS, INK, SILVER, THREAD } from "./cloth";

interface Needle {
  at: Pt;
  lean: number;
  wide: number;
  tall: number;
}
/** Set across the crown between its ears, the tallest in the middle. */
const ACROSS: readonly Needle[] = [
  { at: [80, 55.4], lean: -34, wide: 2.8, tall: 13 },
  { at: [120, 55.4], lean: 34, wide: 2.8, tall: 13 },
  { at: [86.6, 52.6], lean: -20, wide: 3.4, tall: 20 },
  { at: [113.4, 52.6], lean: 20, wide: 3.4, tall: 20 },
  { at: [93.4, 51], lean: -9, wide: 3.6, tall: 26 },
  { at: [106.6, 51], lean: 9, wide: 3.6, tall: 26 },
  { at: [100, 50.4], lean: 0, wide: 4.4, tall: 33 },
];
/** In profile a comb is seen from its end: its needles one behind another. */
const ALONG: readonly Needle[] = [
  { at: [99.6, 51], lean: 11, wide: 2.2, tall: 20 },
  { at: [96, 51], lean: 5, wide: 2.5, tall: 27 },
  { at: [92, 51.6], lean: -2, wide: 2.8, tall: 33 },
];
const SPINE: Record<"front" | "side", string> = {
  front: "M74 59.4Q86 51.6 100 51Q114 51.6 126 59.4",
  side: "M85 55.4Q92 50.8 104 51.8",
};
const DIAMOND = "M0 -7L7 0L0 7L-7 0Z";
const emblem =
  path(DIAMOND, SILVER.mid, ' stroke-width="1.8"') +
  corpsStar(3.9, THREAD, CHANNEL);
export const iceComb = (k: Kit, dir: RedesignView) => {
  const side = dir === "left",
    spine = SPINE[side ? "side" : "front"];
  return (
    lit(
      (side ? ALONG : ACROSS)
        .map(({ at: [x, y], lean, wide, tall }) =>
          group(
            shard(k, wide, tall, GLASS, 1.6),
            `translate(${x} ${y}) rotate(${lean})`,
          ),
        )
        .join(""),
      THREAD,
    ) +
    line(spine, INK, 8.4) +
    line(spine, SILVER.mid, 5.4) +
    line(spine, SILVER.lit, 1.4, 0.9) +
    (side
      ? edgeOn(
          { at: [83.4, 56], turn: 36 },
          {
            shape: DIAMOND,
            wall: SILVER.deep,
            face: emblem,
            deep: 2,
            wide: 0.5,
          },
        )
      : group(emblem, "translate(100 52)"))
  );
};
