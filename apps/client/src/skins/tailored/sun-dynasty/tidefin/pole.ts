import { line, type Pt } from "../../../../champion-redesign/kit";
import { stick } from "../../hua-yun/props/bamboo-stick";
import { CARNELIAN, GOLD } from "../metal";
import { STRIPE } from "./cloth";

/**
 * The pole a pilot stands in the bow with to feel for the river's bed: painted
 * in bands that tell how deep it goes, a fork at the top to push off with.
 */
export const soundingPole = (top: Pt, foot: Pt, ink: string) => {
  const at = (t: number) =>
    `${(top[0] + (foot[0] - top[0]) * t).toFixed(1)} ${(top[1] + (foot[1] - top[1]) * t).toFixed(1)}`;
  const long = Math.hypot(foot[0] - top[0], foot[1] - top[1]),
    [dx, dy] = [(foot[0] - top[0]) / long, (foot[1] - top[1]) / long],
    q = (along: number, out: number) =>
      `${(top[0] + dx * along - dy * out).toFixed(1)} ${(top[1] + dy * along + dx * out).toFixed(1)}`;
  const fork = `M${q(-9, 5.6)}Q${q(-1, 5)} ${q(1, 0)}Q${q(-1, -5)} ${q(-9, -5.6)}`;
  return (
    line(fork, ink, 6.4) +
    stick(top, foot, { ink, wide: 4, tones: ["#d9a45c", "#ffe2ac"] }) +
    line(fork, "#d9a45c", 3.8) +
    line(fork, "#ffe2ac", 1.1, 0.8) +
    [
      [0.12, 0.2, STRIPE],
      [0.24, 0.3, CARNELIAN],
      [0.36, 0.44, STRIPE],
      [0.84, 0.92, STRIPE],
    ]
      .map(
        ([a, b, color]) =>
          `<path d="M${at(+a)}L${at(+b)}" stroke="${color}" stroke-width="4" fill="none"/>`,
      )
      .join("") +
    // The rope that binds the fork.
    line(
      `M${q(2, 2.8)}L${q(3.4, -2.8)}M${q(4.4, 2.8)}L${q(5.8, -2.8)}`,
      GOLD.lit,
      1.5,
    )
  );
};
