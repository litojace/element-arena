import {
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lensesAside, type LensAside } from "../../props/lenses-aside";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { INK, PINK } from "./cloth";

/** Neon shades pushed up on the head, their arms back round it. */
const RIM = "M-15 -7Q0 -10.4 14 -7Q16 1 10.6 7Q2 11 -8 8Q-15.4 4 -15 -7Z";
const lens = (k: Kit) =>
  path(RIM, PINK, "") +
  flat(
    "M-11.6 -4.6Q0 -7.4 10.8 -4.6Q12 1 8 4.8Q1.6 7.6 -6 5.2Q-11.6 2.4 -11.6 -4.6Z",
    k.linear(
      "sunset",
      [0, -7, 0, 7],
      [
        [0, "#3a1a78"],
        [0.5, "#ff5a6e"],
        [1, "#ffd23c"],
      ],
    ),
  ) +
  line("M-7 2L-1 -4.4M-3 3.6L2 -2", "#ffffff", 1.8, 0.85) +
  line("M-12.6 -7Q0 -9.6 11.6 -7", "#ffc0dc", 1.4);
/** From the side they lean back with the brow. */
const ASIDE = {
  far: { at: [66, 64], turn: 30, wide: -0.26, size: 0.92 },
  near: { at: [77, 61.6], turn: 22, wide: 0.48, size: 0.92 },
} satisfies Record<string, LensAside>;
export const shades = (k: Kit, dir: RedesignView) => {
  const run = ringEdges(
    { head: "tidefin", brow: 62, nape: 72, tall: 0, thick: 0 },
    dir,
  )(1);
  const arm = (d: string) => line(d, INK, 6) + line(d, PINK, 3.4);
  // Behind the head only their cord shows.
  if (dir === "up") {
    const cord = smooth(run, false);
    return line(cord, INK, 4.6) + line(cord, PINK, 2.4);
  }
  if (dir === "left")
    return (
      // From the near lens's outer end back round the head.
      arm(smooth([[80, 61.4], ...run.slice(2)], false)) +
      lensesAside(ASIDE, {
        shape: RIM,
        wall: "#a51458",
        face: lens(k),
        deep: 2.4,
      })
    );
  const one = group(lens(k), "translate(116.6 59) rotate(5) scale(.92)");
  return (
    arm("M130 58.6Q134 62 135.4 67") +
    mirrored(arm("M130 58.6Q134 62 135.4 67")) +
    line("M95 56Q100 53.4 105 56", INK, 7) +
    line("M95 56Q100 53.4 105 56", PINK, 4) +
    one +
    group(lens(k), "translate(83.4 59) rotate(-5) scale(.92)") +
    dot(100, 54.2, 1, 0.8, "#ffc0dc")
  );
};
