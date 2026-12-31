import { flat, group, line, path } from "../../../../champion-redesign/kit";
import { plate } from "../../armor/steel";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";
import { INK } from "../props/paint";
import { MINT, MOSS, WOOD } from "./cloth";

/** A leaf from (0, 0) out to the right. */
export const leaf = (paint = MOSS) =>
  path("M0 0Q3 -8 13 -7Q12 2 0 0Z", paint.base, ' stroke-width="1.6"') +
  line("M2.4 -1.4Q6 -4.6 10 -5.4", paint.edge, 1.2, 0.9);
/** A sapling under a glass bell, a mint light in with it; it stands on (0, 0). */
export const sapling = (k: Kit) => {
  const bell =
    "M-12.4 -5V-21Q-12.4 -36 0 -36Q12.4 -36 12.4 -21V-5Q0 -2 -12.4 -5Z";
  return (
    softLight(k, [0, -19, 23], MINT) +
    path(bell, "#dffbf0", ' stroke-width="2" fill-opacity=".62"') +
    path(
      "M-9 -5.6Q-6 -11.4 0 -11.4Q6 -11.4 9 -5.6Q0 -3 -9 -5.6Z",
      WOOD.deep,
      ' stroke-width="1.5"',
    ) +
    line("M0 -10Q-1 -17 .6 -24", INK, 4.4) +
    line("M0 -10Q-1 -17 .6 -24", MOSS.light, 2.2) +
    group(leaf(), "translate(.4 -22) rotate(-26) scale(.76)") +
    group(leaf(), "translate(.2 -20) rotate(26) scale(-.76 .76)") +
    group(leaf(), "translate(0 -14.6) rotate(-6) scale(.6)") +
    line("M-9 -22Q-8.6 -30 -3.4 -32.4", "#ffffff", 2.3, 0.95) +
    flat("M8 -22Q9.6 -18 9 -10L7.6 -10Q8 -17 6.8 -21Z", "#ffffff", 0.75) +
    path(
      "M-3 -36Q-4 -41 0 -41Q4 -41 3 -36Q0 -35 -3 -36Z",
      WOOD.base,
      ' stroke-width="1.6"',
    ) +
    plate(k, "stand", "M-15 -5.6Q0 -2.4 15 -5.6V.4Q0 4 -15 .4Z", WOOD, {
      span: [-14, -5, 14, 2],
      rim: 1,
    })
  );
};
