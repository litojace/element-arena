import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { TailorView } from "../../types";
import type { Fabric } from "../../fabric";
import { INK, VIOLET } from "./ao-dai";

/**
 * The silk cord that carries the champion's own blade on its back: over the
 * shoulder its paw draws from, across the dress and under the other arm.
 */
const RUN: Record<TailorView["dir"], readonly Pt[]> = {
  down: [
    [123, 110],
    [108, 128],
    [88, 141],
    [66, 149],
  ],
  left: [
    [101, 110],
    [95, 126],
    [84, 137],
    [66, 145],
  ],
  up: [
    [77, 110],
    [92, 128],
    [112, 141],
    [134, 149],
  ],
};
export const bladeStrap = (
  dir: TailorView["dir"],
  cord: Pick<Fabric, "base" | "light"> = VIOLET,
  ink = INK,
) => {
  const run = RUN[dir],
    d = smooth(run, false);
  return (
    line(d, ink, 6.6) +
    line(d, cord.base, 3.8) +
    line(
      smooth(
        run.map(([x, y]): Pt => [x - 0.5, y - 0.9]),
        false,
      ),
      cord.light,
      1,
      0.8,
    )
  );
};
