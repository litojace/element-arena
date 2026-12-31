import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit, TailorView } from "../../types";
import type { Held } from "../../vestment/held";
import {
  beads,
  gloss,
  goldLine,
  goldRod,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { spark } from "../../vestment/stars";
import { INK, SKY, WARE } from "./ware";

/**
 * Small Hours, its mortar: other rabbits pound rice in the moon, this one
 * grinds what fell off the stars. The paw has it by a gold handle; the pestle
 * stands in the dust. The mortar's middle is at (0, 0).
 */
const BOWL =
    "M-19 -11Q0 -3.6 19 -11Q20 5 12 12.6Q14.6 16 15 20.6Q0 25.6 -15 20.6Q-14.6 16 -12 12.6Q-20 5 -19 -11Z",
  MOUTH = "M-19 -11Q-18 -19 0 -19Q18 -19 19 -11Q0 -3.6 -19 -11Z",
  LIP = "M-19 -11Q0 -3.6 19 -11",
  HEAP = "M-15 -11Q-12 -18 -4 -17Q2 -22 8 -17Q14 -17 15 -11Q0 -5.6 -15 -11Z";
const PESTLE = "M-3 0Q-3.6 -16 -2.4 -30H2.4Q3.6 -16 3 0Z",
  KNOB = "M-5 -29Q-6.4 -38 0 -39Q6.4 -38 5 -29Q0 -27 -5 -29Z";
const pestle = (k: Kit) =>
  group(
    tile(k, "pestle", PESTLE, WARE, {
      span: [-3, -30, 4, -28],
      rim: 0.8,
      inner: gloss("M-1.2 -24V-10", 1.2),
    }) +
      goldwork(k, "pknob", KNOB, [-5, -39, 5, -28]) +
      goldLine("M-3 -24H3", 1.6),
    "translate(4 -12) rotate(24)",
  );
/** What it grinds: light, and a few that got away. */
const DUST = [
  [[-9, -26, 3.6]],
  [
    [-9, -26, 4.2],
    [-2, -34, 2.6],
    [-17, -33, 2.4],
  ],
  [
    [-9, -27, 5],
    [-1, -37, 3.4],
    [-19, -35, 3],
    [-11, -44, 2.6],
  ],
] as const;
const mortar = (k: Kit, stage: number) =>
  flat(MOUTH, INK) +
  line(MOUTH, INK, 3) +
  pestle(k) +
  line(HEAP, "#ffd873", 2) +
  flat(
    HEAP,
    k.radial(
      "dust",
      [0, -13, 15],
      [
        [0, "#ffffff"],
        [0.55, "#fff3b0"],
        [1, "#ffcf5a"],
      ],
    ),
  ) +
  dot(-7, -13, 1.4, 1.2, "#ffffff") +
  tile(k, "bowl", BOWL, WARE, {
    span: [-17, -10, 17, 20],
    rim: 1.4,
    inner:
      line("M-19 1Q0 9 19 1", SKY.glaze, 9) +
      goldLine("M-19 -4.4Q0 3.4 19 -4.4", 1.2) +
      goldLine("M-17 6.4Q0 14 17 6.4", 1.2) +
      spark(-9, 3.4, 2.6) +
      spark(0, 5.2, 3.4) +
      spark(9, 3.4, 2.6) +
      gloss("M-15.4 -6Q-15 2 -11 7", 1.8),
  }) +
  goldLine(LIP, 2.6) +
  (stage < 2
    ? ""
    : beads(
        [-12, -4, 4, 12].map((x) => [x, +(22 - (x * x) / 90).toFixed(1)]),
        1.7,
      )) +
  DUST[stage - 1]!.map(
    ([x, y, r]) => spark(x, y, r + 2, INK) + spark(x, y, r),
  ).join("");
/** Out at its side from the front; before the belly in profile. */
const HELD = {
  down: { at: [135, 149.5], lean: 8, out: 23, size: 0.94 },
  left: { at: [96, 150], lean: -8, out: -24, size: 0.9 },
} as const;
const SIZE = [0.94, 1, 1.08] as const;
export const smallHours = ({ armsDir, stage }: TailorView): Held => {
  const { at, lean, out, size } = HELD[armsDir === "left" ? "left" : "down"],
    way = Math.sign(out),
    far = +(size * SIZE[stage - 1]!).toFixed(2);
  return {
    at,
    lean,
    draw: (k) =>
      // The handle: out of the bowl, down through the paw, and back in.
      goldRod(
        `M${out - way * 14} -7H${way * 3}Q0 -7 0 -4V7Q0 10 ${way * 3} 10H${out - way * 12}`,
        INK,
        5,
      ) +
      group(
        mortar(k, stage),
        `translate(${out} 0) rotate(${-lean}) scale(${far})`,
      ),
  };
};
