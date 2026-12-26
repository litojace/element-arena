import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { GLOW, INK } from "./cloth";

/**
 * A cook's spice ball: two halves of pierced brass that close on what is in
 * them, warm from the pot, a ring on top to lift it out by.
 */
const ball = (k: Kit) => {
  const hole = (x: number, y: number, r: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r}" fill="#fff1b8" stroke="${GOLD.deep}" stroke-width="1.2"/>`;
  return (
    airLight(
      0,
      0,
      26,
      k.radial(
        "air",
        [0, 0, 26],
        [
          [0.4, GLOW, 0.5],
          [1, GLOW, 0],
        ],
      ),
    ) +
    `<circle cy="-20" r="4.6" fill="none" stroke="${INK}" stroke-width="5"/><circle cy="-20" r="4.6" fill="none" stroke="${GOLD.mid}" stroke-width="2.4"/>` +
    path("M-4 -17H4L5 -12H-5Z", GOLD.mid, ' stroke-width="1.7"') +
    dot(0, 0, 14.6, 14.6, INK) +
    dot(
      0,
      0,
      12.8,
      12.8,
      k.radial(
        "brass",
        [-4, -5, 19],
        [
          [0, GOLD.lit],
          [0.45, GOLD.mid],
          [1, GOLD.deep],
        ],
      ),
    ) +
    lit(
      hole(0, -7.4, 1.5) +
        hole(-6, -5.6, 1.3) +
        hole(6, -5.6, 1.3) +
        flat(
          "M0 2.6L1.5 6L5 7.4L1.5 8.8L0 12L-1.5 8.8L-5 7.4L-1.5 6Z",
          "#fff1b8",
        ) +
        hole(-7.6, 6, 1.3) +
        hole(7.6, 6, 1.3),
      GLOW,
    ) +
    line("M-13.4 -1Q0 3.4 13.4 -1", INK, 4.4) +
    line("M-13 -1Q0 3.4 13 -1", GOLD.lit, 2.2) +
    line("M-8.6 -6.4Q-6.6 -9.6 -3 -10.6", "#ffffff", 2, 0.9)
  );
};
/** In both paws at the belly, which hide it from behind. */
const HELD: Record<RedesignView, string> = {
  down: "translate(100 141)",
  left: "translate(76 141) scale(.94 1)",
  up: "",
};
export const spiceBall = (k: Kit, dir: RedesignView) =>
  dir === "up" ? "" : slungProp("spice-ball", group(ball(k), HELD[dir]));
