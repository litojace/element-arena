import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { INK, REED } from "./cloth";

/**
 * A hairpin of summer: two morning glories, a bud and a curling tendril, over
 * the left temple.
 */
const TRUMPET =
    "M0 -11Q7.4 -11.6 10.4 -5Q13.4 1.6 8.6 7.4Q4 11.8 -2.4 10.8Q-9 9.6 -10.8 3.4Q-12.2 -4 -7 -8.6Q-4 -11 0 -11Z",
  STAR =
    "M0 -9.6L1.6 -2L8.8 -3L2.6 1.4L5.4 8L0 3.2L-5.4 8L-2.6 1.4L-8.8 -3L-1.6 -2Z";
const glory = (k: Kit, name: string, base: string, rim: string) =>
  path(
    TRUMPET,
    k.radial(
      name,
      [0, 0, 12],
      [
        [0, "#ffffff"],
        [0.34, "#ffffff"],
        [0.62, base],
        [1, rim],
      ],
    ),
    ` stroke="${INK}" stroke-width="1.8"`,
  ) +
  flat(STAR, "#ffffff", 0.75) +
  `<circle r="2" fill="#ffe37a"/>`;
const leaf = (turn: number) =>
  group(
    path(
      "M0 0Q-9 -5 -7 -14Q-3.4 -12.6 0 -18Q3.4 -12.6 7 -14Q9 -5 0 0Z",
      "#3f8f6a",
      ` stroke="${INK}" stroke-width="1.7"`,
    ) + line("M0 -2V-13", REED, 1.1, 0.9),
    `rotate(${turn})`,
  );
const AT: Record<RedesignView, readonly [x: number, y: number, turn: number]> =
  {
    down: [134, 66, 8],
    left: [112, 66, 4],
    up: [66, 66, -8],
  };
export const hairpin = (dir: RedesignView) => (k: Kit) => {
  const [x, y, turn] = AT[dir],
    way = dir === "up" ? -1 : 1;
  return group(
    line("M8 8Q18 12 17 21Q15.6 26 12 23.6Q10.6 20.6 14 20", "#3f8f6a", 1.8) +
      leaf(96) +
      leaf(-52) +
      group(
        glory(k, "glory2", "#c99bf2", "#8d5fd6"),
        "translate(-12 5) scale(.74)",
      ) +
      glory(k, "glory1", "#7fb4ff", "#3f6fe0"),
    `translate(${x} ${y}) rotate(${turn}) scale(${way} 1)`,
  );
};
