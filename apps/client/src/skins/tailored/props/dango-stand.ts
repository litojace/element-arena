import {
  dot,
  flat,
  group,
  line,
  oval,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * Moon-viewing dumplings (tsukimi dango): white, round, stacked in a pyramid on
 * a small raised tray of plain wood. (0, 0) is the middle of the tray's rim.
 */
const WOOD = { lit: "#f7dba6", base: "#dcae6a", deep: "#8f6230" },
  R = 4.7;
/** From the back of the pile to the front, the top one last but on its own. */
const PILE: readonly Pt[] = [
  [-8.6, -4],
  [0, -4.2],
  [8.6, -4],
  [-4.4, -11],
  [4.4, -11],
  [0, -18],
];
const dumpling = (k: Kit, i: number, [x, y]: Pt) =>
  oval(
    x,
    y,
    R,
    R - 0.2,
    k.radial(
      `dango${i}`,
      [x - 1.6, y - 1.8, R * 1.7],
      [
        [0, "#ffffff"],
        [0.55, "#fdf5e2"],
        [1, "#cdb58a"],
      ],
    ),
  ) + dot(x - 1.6, y - 1.9, 1.2, 0.9, "#ffffff");
export const dangoStand = (
  k: Kit,
  { at, size = 1 }: { at: Pt; size?: number },
) =>
  group(
    // The foot, with the round window each of its sides has.
    k.form(
      "M-9 3H9L10.6 14H-10.6Z",
      k.linear(
        "foot",
        [-10, 0, 10, 0],
        [
          [0, WOOD.base],
          [0.35, WOOD.lit],
          [1, WOOD.deep],
        ],
      ),
      flat("M-12 1H12V5.4H-12Z", WOOD.deep, 0.5) +
        dot(0, 9.4, 2.9, 2.7, "#4a2f14"),
    ) +
      PILE.map((spot, i) => dumpling(k, i, spot)).join("") +
      k.form(
        "M-16.4 -1.6L-14.6 4H14.6L16.4 -1.6Q0 1.4 -16.4 -1.6Z",
        k.linear(
          "tray",
          [-16, 0, 16, 0],
          [
            [0, WOOD.base],
            [0.35, WOOD.lit],
            [1, WOOD.deep],
          ],
        ),
        line("M-15 0.4Q0 3 15 0.4", "#fff3d2", 1.1, 0.9),
      ),
    `translate(${at.join(" ")}) scale(${size})`,
  );
