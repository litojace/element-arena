import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";

/**
 * A paper bag of roast chestnuts (gunbam), each slit before it went on the
 * coals so that its golden meat shows, still warm enough to glow. It is 30
 * wide and 38 high round (0, 0).
 */
const NUT = { lit: "#d98b4a", base: "#8a4520", deep: "#46200e" },
  MEAT = { lit: "#fffbd0", base: "#ffd45e" };
const PAPER = { lit: "#fff6df", base: "#e8cf9f", deep: "#a67c48" };
/** From the back of the heap to the front: where, how big, how it lies. */
const HEAP = [
  [-6, -15.4, 0.9, -20],
  [6.4, -15.8, 0.9, 24],
  [-11, -9.6, 0.94, -36],
  [11, -9.8, 0.94, 40],
  [0, -10.6, 1.06, 4],
] as const;
const chestnut = (k: Kit, ink: string) =>
  path(
    "M0 -7.4Q2 -5.6 5.4 -4.4Q8.6 -1.4 7.4 2.8Q5 6.6 0 6.6Q-5 6.6 -7.4 2.8Q-8.6 -1.4 -5.4 -4.4Q-2 -5.6 0 -7.4Z",
    k.linear(
      "nut",
      [-6, -6, 6, 6],
      [
        [0, NUT.lit],
        [0.5, NUT.base],
        [1, NUT.deep],
      ],
    ),
    ` stroke="${ink}" stroke-width="1.6"`,
  ) +
  // The slit, burst open by the fire.
  lit(
    flat(
      "M-4.6 -0.6Q0 -4.4 4.6 -0.8Q2.6 3.8 0 3.8Q-2.8 3.8 -4.6 -0.6Z",
      MEAT.base,
    ) +
      flat(
        "M-2.8 -0.6Q0 -2.6 2.6 -0.8Q0.8 1.2 -0.6 1.2Q-1.8 1 -2.8 -0.6Z",
        MEAT.lit,
      ),
    "#ffcf6a",
    "pulse",
  ) +
  line("M-4.6 -0.6Q0 -4.4 4.6 -0.8", NUT.deep, 1.1) +
  dot(-4.2, -3.4, 1.2, 0.8, "#ffe2bc", 0.8);
export const chestnutBag = (
  k: Kit,
  {
    at: [x, y],
    size,
    turn,
    ink,
  }: { at: Pt; size: number; turn: number; ink: string },
) =>
  group(
    path(
      "M-13.6 -8Q0 -13 13.6 -8L12.6 0H-12.6Z",
      PAPER.deep,
      ` stroke="${ink}" stroke-width="2"`,
    ) +
      HEAP.map(([nx, ny, r, lean]) =>
        group(
          chestnut(k, ink),
          `translate(${nx} ${ny}) rotate(${lean}) scale(${r})`,
        ),
      ).join("") +
      k.form(
        "M-14 -6.6L-10.4 -4.4L-7 -6.8L-3.4 -4.2L0 -6.4L3.6 -4L7 -6.6L10.6 -4.4L14 -6.6L11.8 17.4Q0 21 -11.8 17.4Z",
        k.linear(
          "paper",
          [-13, 0, 13, 4],
          [
            [0, PAPER.lit],
            [0.5, PAPER.base],
            [1, "#c9a56c"],
          ],
        ),
        // Printed in red stripes; the paper creased where it is held.
        line(
          "M-8.6 -3L-7.4 18M-0.2 -3.6V19.6M8.4 -3L7.2 18",
          "#e2523e",
          2.6,
          0.85,
        ) +
          line(
            "M-11.6 6L-6 9L-10.8 13M11.8 5L6.6 8.6L10.6 12",
            PAPER.deep,
            1.1,
            0.75,
          ) +
          flat("M-14 13Q0 18 14 11V22H-14Z", PAPER.deep, 0.35) +
          // The warm light of the nuts on its mouth.
          flat("M-14 -8H14V-1Q0 4 -14 -1Z", "#ffd36a", 0.35),
        { kind: "seam" },
      ),
    `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
  );
