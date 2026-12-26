import type { RedesignView } from "../../../../champion-redesign/registry";
import { line, smooth } from "../../../../champion-redesign/kit";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import { at } from "./flowers";

/** Flowers bound on a green cord, all the way round the head. */
export interface Wreath {
  ring: TiltedRing;
  ink: string;
  green: string;
  /** What is bound on it, in turn, each drawn round (0, 0). */
  flowers: readonly string[];
  size?: number;
}
export const wreath = (
  dir: RedesignView,
  { ring, ink, green, flowers, size = 0.66 }: Wreath,
) => {
  const run = ringEdges(ring, dir)(0.5),
    d = smooth(run, false),
    last = run.length - 1;
  return (
    line(d, ink, 6.4) +
    line(d, green, 3.8) +
    run
      .map(([x, y], i) =>
        at(
          flowers[i % flowers.length],
          x,
          y,
          // Seen from the side where the ring turns away.
          i === 0 || i === last ? size * 0.76 : size,
          i * 30,
        ),
      )
      .join("")
  );
};
