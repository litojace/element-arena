import {
  dot,
  flat,
  line,
  oval,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * The papier-mâché mask of ông Địa, the round laughing earth god who dances
 * ahead of the lion at Mid-Autumn: a bald pink dome with a tuft of hair tied
 * up on top, thick brows, eyes shut with laughing, big ears and red lips.
 * Worn pushed up on the crown of the head by a red ribbon.
 */
const SKIN = ["#ffe6cf", "#ffc09a", "#d9764f"] as const;
const INK = "#5a1d14",
  RIBBON = "#e5322b";

/** The dome's edge: brow, cheeks and chin. */
const DOME =
  "M0 -19.6Q20.6 -19 22 0.6Q22 17.4 0 18.8Q-22 17.4 -22 0.6Q-20.6 -19 0 -19.6Z";
/** Its painted face, inside the rim the pulp was pressed over. */
const PAINTED =
  "M0 -17.4Q18.6 -16.8 19.8 0.6Q19.8 15.4 0 16.6Q-19.8 15.4 -19.8 0.6Q-18.6 -16.8 0 -17.4Z";
/** Painted ears that stand out from the dome. */
const ears = (right: string) =>
  path(
    "M-20 -4Q-27.6 -7 -27 1Q-26.6 9.4 -20.4 9Z",
    SKIN[1],
    ' stroke-width="1.5"',
  ) +
  path("M20 -4Q27.6 -7 27 1Q26.6 9.4 20.4 9Z", right, ' stroke-width="1.5"');

/** Hair, cheeks, brows, laughing eyes, nose and mouth, in lacquer. */
const wholeFace =
  // Black hair painted on the crown, a peach's shape.
  flat(
    "M0 -7.6Q-8.4 -11 -7.6 -17.2Q0 -17.8 7.6 -17.2Q8.4 -11 0 -7.6Z",
    "#33211f",
  ) +
  line("M-4.6 -15Q-1 -15.8 2.6 -15.2", "#8c7470", 1.4, 0.8) +
  dot(-12.6, 6, 5, 3.9, "#ff4f4f", 0.66) +
  dot(12.6, 6, 5, 3.9, "#ff4f4f", 0.66) +
  line(
    "M-15.4 -6Q-10.6 -11.4 -5.4 -6.8M15.4 -6Q10.6 -11.4 5.4 -6.8",
    INK,
    2.8,
  ) +
  // The holes the dancer looks through.
  flat("M-14.6 0.4Q-10 -5 -5.2 0.4Q-10 -1.6 -14.6 0.4Z", "#2a0f0c") +
  flat("M14.6 0.4Q10 -5 5.2 0.4Q10 -1.6 14.6 0.4Z", "#2a0f0c") +
  line("M-14.6 0.4Q-10 -5 -5.2 0.4M14.6 0.4Q10 -5 5.2 0.4", "#2a0f0c", 1.5) +
  line("M-3 3.2Q0 5.8 3 3.2", "#b8452f", 1.7) +
  path(
    "M-9.8 6.4Q0 10 9.8 6.4Q7 14.8 0 14.8Q-7 14.8 -9.8 6.4Z",
    "#c91f1c",
    ' stroke-width="1.3"',
  ) +
  flat("M-7.4 8Q0 10.4 7.4 8L6.2 10.6Q0 12.4 -6.2 10.6Z", "#fffaf0") +
  // Lacquer.
  `<g transform="rotate(-24 -9 -11)">${dot(-10, -12, 4.6, 1.7, "#ffffff", 0.85)}</g>`;
/** The same laugh in a few bold strokes, for a fight. */
const boldFace =
  flat(
    "M0 -6.6Q-9.4 -10 -8.6 -17.4Q0 -18.2 8.6 -17.4Q9.4 -10 0 -6.6Z",
    "#33211f",
  ) +
  dot(-13, 6.4, 5.6, 4.6, "#ff4f4f", 0.8) +
  dot(13, 6.4, 5.6, 4.6, "#ff4f4f", 0.8) +
  line("M-15 1Q-10 -6.4 -4.8 1M15 1Q10 -6.4 4.8 1", "#2a0f0c", 3.6) +
  path(
    "M-10.4 5.4Q0 9 10.4 5.4Q7.6 16 0 16Q-7.6 16 -10.4 5.4Z",
    "#c91f1c",
    ' stroke-width="1.6"',
  ) +
  flat("M-7.6 7.6Q0 10 7.6 7.6L6 11Q0 12.8 -6 11Z", "#fffaf0");

/** Seen from the front, about 44 wide, its middle at (0, 0). */
const face = (k: Kit, narrow: number, small: boolean) =>
  `<g transform="scale(${narrow} 1)">${
    ears(SKIN[2]) +
    k.form(
      DOME,
      "#fff3dd",
      flat("M0 20Q24 18 23 -4L30 24H-6Z", "#b58a5e", 0.75) +
        flat(
          PAINTED,
          k.radial(
            "mask",
            [-7, -9, 34],
            [
              [0, SKIN[0]],
              [0.4, SKIN[1]],
              [1, SKIN[2]],
            ],
          ),
        ),
    ) +
    (small ? boldFace : wholeFace)
  }</g>`;

export const maskAt = (
  k: Kit,
  [x, y]: Pt,
  { turn = 0, narrow = 1, size = 1, small = false } = {},
) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${face(k, narrow, small)}</g>`;

/** Its hollow back, pushed up past the crown: seen from behind. */
export const maskBehind = (k: Kit, [x, y]: Pt, turn = 0, size = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${
    ears(SKIN[1]) +
    k.form(
      DOME,
      "#fff3dd",
      flat(
        PAINTED,
        k.linear(
          "hollow",
          [0, -18, 0, 12],
          [
            [0, "#8a6a4c"],
            [0.6, "#d6b88e"],
            [1, "#e6cda4"],
          ],
        ),
      ) +
        // Layers of old newspaper pasted into the mold.
        line(
          "M-12 -12L-4 -3M2 -16L8 -4M-17 -2L-8 4M12 -8L17 2",
          "#a5835c",
          1,
          0.6,
        ),
    )
  }</g>`;

/** The bow its ribbon is tied in, with two tails. */
export const ribbonBow = ([x, y]: Pt, size = 1) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${
    path("M-1 1Q-9 9 -11 24L-6.4 21.6L-3 25Q-2 11 2 2Z", "#c2241f") +
    path("M1 1Q8 10 9 27L5 23.6L1 26.6Q1 11 -2 2Z", RIBBON) +
    path("M0 0Q-8 -10 -15 -6Q-18 0 -14 5Q-7 7 0 0Z", RIBBON) +
    path("M0 0Q8 -10 15 -6Q18 0 14 5Q7 7 0 0Z", "#d42a24") +
    line("M-3 -1.6Q-8 -5 -12 -3.4", "#ff9a86", 1.5, 0.8) +
    line("M3 -1.6Q8 -5 12 -3.4", "#ff9a86", 1.5, 0.6) +
    oval(0, 0, 3.6, 3.4, "#f4503f")
  }</g>`;
export const RIBBON_RED = RIBBON;
