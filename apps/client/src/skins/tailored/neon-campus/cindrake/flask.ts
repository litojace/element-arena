import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { stickInPaw, type HeldStick } from "../../alma-mexicana/held";
import type { Kit } from "../../types";
import { INK, PAW } from "./cloth";
import { softLight } from "../props/soft-light";

/**
 * A round flask, standing on (0, 0): held by its neck, the brew in it bright
 * green, its bubbles on the way up.
 */
const flask = (k: Kit, long: number) => {
  const top = -long;
  const glass = `M-4 ${top}V-22.6Q-13.4 -19 -13.4 -10.6Q-13.4 -1 -5 0H5Q13.4 -1 13.4 -10.6Q13.4 -19 4 -22.6V${top}Z`;
  return (
    softLight(k, [0, -10, 25], "#a6ff70") +
    k.form(
      glass,
      k.linear(
        "glass",
        [-12, -20, 12, 0],
        [
          [0, "#f4fdff"],
          [0.6, "#cdeef2"],
          [1, "#9cc8d2"],
        ],
      ),
      flat(
        "M-16 -13.4Q-8 -16.4 0 -13.6Q8 -11 16 -13.6V4H-16Z",
        k.linear(
          "brew",
          [0, -14, 0, 0],
          [
            [0, "#c8ff5c"],
            [0.5, "#6df07a"],
            [1, "#25b877"],
          ],
        ),
      ) +
        line("M-14 -13.4Q-8 -16.4 0 -13.6Q8 -11 14 -13.6", "#f2ffc4", 1.6) +
        dot(-4.6, -6, 2.3, 2.3, "#eaffb0") +
        dot(3.6, -8.6, 1.7, 1.7, "#eaffb0") +
        dot(5.6, -3.6, 1.2, 1.2, "#eaffb0") +
        dot(0.4, -4, 1, 1, "#eaffb0"),
    ) +
    dot(1, -18, 1.5, 1.5, "#8ff48c") +
    line("M-9.6 -13.4Q-9 -17.6 -5.6 -19.4", "#ffffff", 2.2, 0.95) +
    path(
      `M-6 ${top - 2}Q0 ${top - 3.6} 6 ${top - 2}Q7 ${top} 6 ${top + 2}Q0 ${top + 3.4} -6 ${top + 2}Q-7 ${top} -6 ${top - 2}Z`,
      "#e6f7fa",
      ' stroke-width="1.8"',
    ) +
    // The brew froths up over its mouth.
    [
      [-3.4, top - 4.4, 2.8],
      [3.8, top - 4, 2.3],
      [0.6, top - 7.4, 2.6],
    ]
      .map(
        ([x, y, r]) =>
          dot(x, y, r + 1.1, r + 1.1, INK) +
          dot(x, y, r, r, "#a4f97a") +
          dot(x - r * 0.35, y - r * 0.4, r * 0.35, r * 0.35, "#ffffff"),
      )
      .join("")
  );
};
const HELD: Record<RedesignView, HeldStick> = {
  down: {
    foot: [58, 171],
    top: [58, 136],
    at: [58.4, 144],
    wrist: [68.5, 135],
  },
  left: {
    foot: [62.2, 168.4],
    top: [62.2, 133.4],
    at: [62.6, 141.4],
    wrist: [70.8, 135],
  },
  up: {
    foot: [142, 171],
    top: [142, 136],
    at: [141.6, 144],
    wrist: [131.5, 135],
  },
};
/** Its bubbles rise over the wrist. */
const BUBBLED = { ...PAW, crossed: true };
export const heldFlask = stickInPaw("flask", BUBBLED, flask, HELD);
