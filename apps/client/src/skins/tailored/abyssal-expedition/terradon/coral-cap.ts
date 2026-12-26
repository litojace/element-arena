import { dot, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { softLight } from "../../neon-campus/props/soft-light";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { BRONZE } from "../props/metal";
import { CORAL, INK } from "./cloth";

/** The crown of an old diver's helmet, a bolted band at its foot. */
const CAP: CloseCap = {
  head: "terradon",
  cloth: BRONZE,
  brow: 69,
  nape: 73,
  top: 50,
  past: 1.4,
  full: 0.6,
  worn: (_, { edge }) => {
    const band = smooth(
      edge.map(([x, y]): Pt => [x, y - 4]),
      false,
    );
    return (
      line(band, INK, 10) +
      line(band, BRONZE.base, 7) +
      line(
        smooth(
          edge.map(([x, y]): Pt => [x, y - 6]),
          false,
        ),
        BRONZE.light,
        1.3,
      ) +
      edge
        .slice(1, -1)
        .filter((_, i) => i % 2 === 0)
        .map(
          ([x, y]) =>
            dot(x, y - 3.6, 2.4, 2.4, INK) +
            dot(x, y - 3.6, 1.5, 1.5, BRONZE.light),
        )
        .join("")
    );
  },
};
/** A sprig of living coral that settled on it: round arms, lit at the tips. */
const ARMS: readonly (readonly [string, Pt])[] = [
  ["M0 6Q-2 -5 3 -20", [3, -20]],
  ["M0 -5Q-6 -9 -9 -18", [-9, -18]],
  ["M-6 -11Q-11 -10 -14 -11", [-14, -11]],
  ["M1 -12Q7 -13 10 -18", [10, -18]],
  ["M1 -4Q9 -6 14 -11", [14, -11]],
];
const coral = (k: Kit) =>
  softLight(k, [1, -14, 18], CORAL.mid) +
  ARMS.map(([d]) => line(d, INK, 7)).join("") +
  ARMS.map(([d]) => line(d, CORAL.mid, 4)).join("") +
  ARMS.map(
    ([d]) =>
      `<path d="${d}" transform="translate(-.8 -.4)" fill="none" stroke="${CORAL.lit}" stroke-width="1" stroke-linecap="round" opacity=".7"/>`,
  ).join("") +
  ARMS.map(([, [x, y]]) => dot(x, y, 1.9, 1.9, "#fff4dc")).join("");
/** Where its own sprout grows, a little to its left. */
const SITS: Record<RedesignView, string> = {
  down: "translate(105 52) rotate(4) scale(1.3)",
  left: "translate(104 52) rotate(4) scale(1.3)",
  up: "translate(95 52) rotate(-4) scale(-1.3 1.3)",
};
export const coralCap = (k: Kit, dir: RedesignView) =>
  `<g transform="${SITS[dir]}">${coral(k)}</g>` + closeCap(k, dir, CAP);
