import { airLight, flat, line } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { INK, NIGHT, STRIPE } from "./cloth";

const CUP = "#6fa8dc";
/** A big mug of cocoa standing on (0, 0), for a long quiet watch. */
export const cocoa = (k: Kit) => {
  const steam =
    "M-4 -24Q-7.6 -28 -4 -32Q-1 -35.4 -3.6 -39M4 -24Q.6 -28 4 -32Q7 -35 4.6 -38";
  return (
    airLight(
      0,
      -26,
      17,
      k.radial(
        "warm",
        [0, -26, 17],
        [
          [0, "#fff0d6", 0.55],
          [1, "#fff0d6", 0],
        ],
      ),
    ) +
    line(steam, "#ffffff", 2.4, 0.75) +
    `<path d="M-11 -14Q-20 -14.6 -19.4 -8Q-18.6 -2.4 -9.6 -3.4" fill="none" stroke="${INK}" stroke-width="7"/><path d="M-11 -14Q-20 -14.6 -19.4 -8Q-18.6 -2.4 -9.6 -3.4" fill="none" stroke="${CUP}" stroke-width="3.6"/>` +
    k.form(
      "M-12 -20H12V-4Q11.6 1 7 1.6Q0 3 -7 1.6Q-11.6 1 -12 -4Z",
      clothFill(
        k,
        "mug",
        { ...NIGHT, base: CUP, light: "#e2f4ff", deep: STRIPE },
        [-12, -18, 12, 0],
      ),
      flat("M1.6 -14A5.6 5.6 0 1 0 5 -5.4A4.6 4.6 0 0 1 1.6 -14Z", "#fff0a8") +
        line("M-8.6 -15V-5", "#ffffff", 2.2, 0.8),
    ) +
    `<ellipse cx="0" cy="-20" rx="12" ry="4" fill="#e8f6ff" stroke="${INK}" stroke-width="2"/>` +
    `<ellipse cx="0" cy="-19.8" rx="9.4" ry="2.8" fill="#7a4326"/>` +
    [
      [-3.4, -20.6],
      [3, -21],
    ]
      .map(
        ([x, y]) =>
          `<rect x="${x - 2.6}" y="${y - 2.2}" width="5.2" height="4" rx="1.4" fill="#fffaf2" stroke="${INK}" stroke-width="1.2"/>`,
      )
      .join("")
  );
};
