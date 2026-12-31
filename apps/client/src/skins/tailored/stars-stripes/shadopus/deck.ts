import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { BLACK, CYAN, GOLD, INK, PINK } from "./cloth";

/**
 * A small turntable for the street, seen a little from above: a record and its
 * arm, a row of faders, and lights along its front. Its middle is at (0, 0).
 */
const record = (x: number, y: number) =>
  dot(x, y, 14.4, 7.6, "#8f86b4") +
  dot(x, y, 13.2, 6.8, "#120c1c") +
  `<ellipse cx="${x}" cy="${y}" rx="10.4" ry="5.2" fill="none" stroke="#5d5478" stroke-width=".8"/>` +
  `<ellipse cx="${x}" cy="${y}" rx="7.8" ry="3.9" fill="none" stroke="#5d5478" stroke-width=".8"/>` +
  line(
    `M${x - 11} ${y - 1.6}Q${x - 9} ${y - 4.4} ${x - 5} ${y - 5.4}`,
    "#ffffff",
    1.4,
    0.7,
  ) +
  dot(x, y, 5, 2.6, PINK) +
  dot(x, y, 1.1, 0.7, "#ffffff");
const fader = (x: number, at: number, color: string) =>
  line(`M${x} -5V5`, "#120c1c", 2.2) +
  path(
    `M${x - 2.4} ${at - 1.6}H${x + 2.4}V${at + 1.6}H${x - 2.4}Z`,
    color,
    ' stroke-width="1"',
  );
export const deck = (k: Kit) => {
  const lights = [-22, -15.4, -8.8, -2.2, 4.4, 11, 17.6, 24]
    .map((x, i) => flat(`M${x - 2.2} 11.4h4.4v3.4h-4.4Z`, i % 2 ? CYAN : PINK))
    .join("");
  return (
    path("M-29 8H29V17Q0 19.4 -29 17Z", BLACK.deep) +
    k.form(
      "M-25 -9.6Q0 -11.6 25 -9.6L29.4 8.4Q0 10.4 -29.4 8.4Z",
      k.linear(
        "deck",
        [-20, -10, 20, 9],
        [
          [0, "#cfc4f2"],
          [0.5, "#8d7cc4"],
          [1, "#54427f"],
        ],
      ),
      record(-9.4, -0.8) +
        line("M7.4 -6.6L6 1.4L1.6 3.4", INK, 3) +
        line("M7.4 -6.6L6 1.4L1.6 3.4", "#ffffff", 1.4) +
        dot(7.6, -6.6, 2.4, 1.8, GOLD) +
        fader(13, 1.6, GOLD) +
        fader(18, -2, CYAN) +
        fader(23, 2.6, PINK),
    ) +
    lights
  );
};
