import { dot, group, line, path } from "../../../../champion-redesign/kit";
import { sewn, type Drape } from "../../drape";
import type { Fabric } from "../../fabric";

/** What closes a raincoat, drawn round (0, 0): big enough for a paw in the wet. */
export const button = ({ base, light, deep }: Fabric) =>
  dot(0.3, 0.9, 4.3, 4.2, deep) +
  dot(0, 0, 4.1, 3.9, base) +
  `<circle r="2.7" fill="none" stroke="${deep}" stroke-width=".8" opacity=".55"/>` +
  line("M-2.9 -1.5Q-1.7 -3.1 .6 -3.1", light, 1.2, 0.95) +
  dot(-1, 0.2, 0.62, 0.62, deep) +
  dot(1, 0.2, 0.62, 0.62, deep);
/** A wooden or horn toggle through a loop of cord. */
export const toggle = (wood: Fabric, cord: string) =>
  line("M-8 0Q-3 -2.6 0 0Q3 2.6 8 0", cord, 1.7) +
  group(
    path(
      "M-4.6 -2Q0 -3.2 4.6 -2Q6 0 4.6 2Q0 3.2 -4.6 2Q-6 0 -4.6 -2Z",
      wood.base,
      ` stroke="${wood.deep}" stroke-width="1.2"`,
    ) + line("M-3.4 -1.1Q0 -2 3 -1.2", wood.light, 1, 0.9),
    "rotate(-4)",
  );

/** A row of them down the front, `u` round it. */
export const closures = (
  on: Drape,
  u: number,
  heights: readonly number[],
  drawn: string,
  size = 1,
) => heights.map((v) => sewn(drawn, on.spot(u, v), size)).join("");
