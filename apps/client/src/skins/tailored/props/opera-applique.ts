import {
  dot,
  flat,
  group,
  line,
  oval,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * What is sewn on hát bội armor: the hổ phù, a padded beast's face with fur
 * all round, no lower jaw and its tongue out; small curled clouds cut from
 * colored satin, corded in red; and crystals.
 */
export const SATIN = {
  yellow: "#f7bf2c",
  red: "#d3242f",
  black: "#26202c",
  white: "#fdf6ea",
  green: "#239a55",
  blue: "#2a62bd",
} as const;
const CORD = { red: "#b01c28", white: "#fffaf0" } as const;

/** A ring of fur tufts round an oval, longer at the sides. */
const fur = (rx: number, ry: number, long: number) => {
  const tufts = 26;
  const at = (i: number, by: number) => {
    const a = (i / tufts) * 2 * Math.PI;
    return `${(Math.cos(a) * (rx + by)).toFixed(1)} ${(Math.sin(a) * (ry + by)).toFixed(1)}`;
  };
  return (
    Array.from(
      { length: tufts },
      (_, i) =>
        `${i ? "" : `M${at(0, 0)}`}L${at(i + 0.6, long * (i % 3 ? 1 : 0.72))}L${at(i + 1, 0)}`,
    ).join("") + "Z"
  );
};
const both = (d: string, color: string, ink: string, width = 1) =>
  [1, -1]
    .map((side) =>
      group(
        path(d, color, ` stroke="${ink}" stroke-width="${width}"`),
        `scale(${side} 1)`,
      ),
    )
    .join("");

/** The beast's face about (0, 0), 28 wide and 24 tall with its fur. */
export const tigerFace = (k: Kit, name: string, color: string = SATIN.yellow) =>
  path(fur(10.8, 8.6, 3.2), "#fbf7f0", ' stroke="#8f8378" stroke-width=".9"') +
  path(
    "M-2.6 6Q-3.4 10.6 0 11.4Q3.4 10.6 2.6 6Z",
    SATIN.red,
    ' stroke-width="1"',
  ) +
  path(
    smooth([
      [0, -6.4],
      [5, -6.2],
      [10, -8],
      [9.8, -2],
      [10, 3],
      [6.4, 6.8],
      [1.6, 5.8],
      [0, 5],
      [-1.6, 5.8],
      [-6.4, 6.8],
      [-10, 3],
      [-9.8, -2],
      [-10, -8],
      [-5, -6.2],
    ]),
    k.radial(
      name,
      [-3, -4, 14],
      [
        [0, "#fff0a8"],
        [0.4, color],
        [1, "#b8741a"],
      ],
    ),
    ' stroke-width="1.3"',
  ) +
  both(
    "M2.4 1.6Q5 5 8.4 2.4Q7.4 5 5 5Q2.8 4.4 2.4 1.6Z",
    SATIN.green,
    "none",
    0,
  ) +
  both(
    "M1.8 -4.2Q3 -7 4.4 -5.4Q5.4 -7.4 6.4 -5.4Q8 -6.8 8.4 -4.2Q5 -5.4 1.8 -4.2Z",
    SATIN.black,
    "none",
    0,
  ) +
  [-4.8, 4.8]
    .map(
      (x) =>
        oval(x, -0.6, 3.4, 3.4, "#fffdf6", ' stroke-width="1"') +
        dot(x, -0.4, 1.8, 1.9, "#17101c") +
        dot(x - 0.6, -1.2, 0.7, 0.7, "#ffffff"),
    )
    .join("") +
  path(
    "M0 -4.4Q1.6 -1 2.6 2.6Q0 4.4 -2.6 2.6Q-1.6 -1 0 -4.4Z",
    SATIN.red,
    ' stroke-width=".9"',
  ) +
  line("M-1.6 2.2Q0 3 1.6 2.2", SATIN.yellow, 0.8, 0.9);

/** A satin cloud with its curl, about (0, 0), 8 wide. */
export const satinCloud = (color: string, at: Pt, turn = 0, size = 1) =>
  group(
    path(
      "M-3.6 4.4L-3.4 1Q-4.8 -1.4 -2.4 -3.2Q-0.4 -4.4 1 -5.6Q2.2 -7 3.8 -6.6Q3.4 -5 4 -3.6Q5 -2 4 -0.4Q4.8 1.6 3.2 2.4Q2.4 4.4 -3.6 4.4Z",
      color,
      ` stroke="${CORD.red}" stroke-width="1"`,
    ) +
      line(
        "M-3.2 1.2Q0.2 3 1.6 0.4Q1.8 -2 -0.4 -1.8Q-1.8 -1 -0.6 0",
        color === SATIN.white ? CORD.red : CORD.white,
        1,
      ),
    `translate(${at[0]} ${at[1]}) rotate(${turn}) scale(${size})`,
  );
/** A crystal sewn on. */
export const crystal = (x: number, y: number, r = 1.4) =>
  dot(x, y, r + 0.5, r + 0.5, "#8d97ab") +
  dot(x, y, r, r, "#e9f4ff") +
  flat(
    `M${x - r * 0.7} ${y}L${x} ${y - r * 0.7}L${x + r * 0.2} ${y}Z`,
    "#ffffff",
  );

/** One of its tail feathers, on the viewer's right: out, down and curled up. */
const TAIL_FEATHER = "M1.6 2.6Q3.4 10.4 9 10.6Q13.4 10 12.6 5.8Q11.4 3 9 5";
/**
 * A phoenix seen from above, about (0, 0), 28 wide and 28 tall: a long neck
 * with a crested head turned aside, its wings swept back in long feathers, its
 * tail curling out to both sides round an eyed plume.
 */
export const phoenix = () =>
  [1, -1]
    .map((side) =>
      group(
        line(TAIL_FEATHER, "#2a1410", 4) +
          line(TAIL_FEATHER, SATIN.green, 2.6) +
          line(TAIL_FEATHER, CORD.white, 0.7) +
          path(
            "M1.4 -5Q6 -9 12.6 -4.6Q14.4 -2 13.6 1.4Q11.8 0 11 -.4Q11 2 9.6 3.4Q8.2 1.6 7.4 1Q6.8 3 5.4 3.8Q3.4 2 1.6 2Z",
            SATIN.yellow,
            ' stroke-width="1.1"',
          ) +
          line("M3 -3.4Q7 -5.4 11 -2.4M3 -1Q5.6 -2.2 8 -.4", CORD.red, 1.1),
        `scale(${side} 1)`,
      ),
    )
    .join("") +
  path(
    "M0 1Q3.4 6 2.4 10Q1.6 13 0 13.4Q-1.6 13 -2.4 10Q-3.4 6 0 1Z",
    SATIN.blue,
    ' stroke-width="1"',
  ) +
  dot(0, 9.6, 1.1, 1.5, SATIN.yellow) +
  path(
    "M-1.6 -8Q-2 -13.4 1.4 -13.6Q3.4 -13.2 6 -11.4Q3.4 -10.8 2 -10.2Q1.6 -8 2.6 -4Q3 1 0 4Q-3 1 -2.6 -4Q-2 -6 -1.6 -8Z",
    SATIN.red,
    ' stroke-width="1.1"',
  ) +
  line(
    "M0 -13.4Q-2.6 -14.6 -3.4 -13M-1 -12.4Q-3.4 -12.6 -3.8 -10.8",
    SATIN.yellow,
    1.2,
  ) +
  dot(1.2, -11.8, 0.6, 0.6, CORD.white) +
  line("M-1.6 -4Q0 -2.8 1.6 -4M-1.6 -1Q0 .2 1.6 -1", SATIN.yellow, 0.9);
