import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * A daruma doll: papier-mâché, round-bottomed, so it rights itself when it is
 * tipped over. One eye is painted in when a wish is made, the other when it has
 * come true. (0, 0) is its middle.
 */
const BODY =
    "M0 -14.4Q9.6 -14.4 13 -6.4Q16 1 13.4 7.4Q10 13.8 0 13.8Q-10 13.8 -13.4 7.4Q-16 1 -13 -6.4Q-9.6 -14.4 0 -14.4Z",
  FACE =
    "M0 -9Q9.4 -10.4 9.6 -3.4Q9.4 3.6 0 3.4Q-9.4 3.6 -9.6 -3.4Q-9.4 -10.4 0 -9Z",
  RIDGES =
    "M-11 7Q-7.4 4.4 -4.4 8.4M11 7Q7.4 4.4 4.4 8.4M-6.6 11.4Q-3.4 7.4 0 11.4Q3.4 7.4 6.6 11.4";
const faceOf = (ink: string) =>
  path(FACE, "#fdf0d8", ` stroke="${ink}" stroke-width="1.5"`) +
  // Its brows are cranes, its beard a turtle: two strokes each here.
  line("M-7.4 -5.8Q-4.4 -8.6 -1.8 -6M7.4 -5.8Q4.4 -8.6 1.8 -6", ink, 1.7) +
  dot(-4.2, -2.6, 2.7, 2.7, ink) +
  dot(-4.2, -2.6, 1.7, 1.7, "#ffffff") +
  dot(4.2, -2.6, 2.7, 2.7, ink) +
  dot(3.5, -3.4, 0.8, 0.8, "#ffffff") +
  flat("M-2.4 0.8Q0 2.6 2.4 0.8Q0 1.4 -2.4 0.8Z", ink);
export const darumaDoll = (
  k: Kit,
  {
    at,
    size = 1,
    ink,
    away = false,
  }: {
    at: Pt;
    size?: number;
    ink: string;
    /** Seen from behind: only the ridges go round. */
    away?: boolean;
  },
) =>
  group(
    k.form(
      BODY,
      k.radial(
        "doll",
        [-4, -7, 22],
        [
          [0, "#ff7a5c"],
          [0.4, "#dc2b2b"],
          [1, "#8a1020"],
        ],
      ),
      line(RIDGES, "#ffd670", 1.7) + dot(-6.6, -11, 2.6, 1.4, "#ffffff", 0.65),
    ) + (away ? "" : faceOf(ink)),
    `translate(${at.join(" ")}) scale(${size})`,
  );
