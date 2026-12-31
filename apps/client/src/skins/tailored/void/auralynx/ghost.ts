import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { BRASS, INK, IRON } from "./iron";

/** Ghost light behind glass: its color where it is thick, clear at the rim. */
export const ghostGlass = (
  k: Kit,
  name: string,
  d: string,
  [x, y, r]: readonly [number, number, number],
) =>
  line(d, INK, 3.4) +
  flat(
    d,
    k.radial(
      name,
      [x, y, r],
      [
        [0, "#ffffff"],
        [0.3, IRON.hot],
        [0.7, IRON.rune],
        [1, "#27508f"],
      ],
    ),
  );
/** A little prisoner, quite at home: 14 wide, its head's middle on (0, 0). */
export const littleGhost = (transform: string) =>
  group(
    flat(
      "M-7 1Q-7 -8 0 -8Q7 -8 7 1V11Q5 8 3.4 11Q1.6 14 0 11Q-1.6 8 -3.4 11Q-5 14 -7 11Z",
      "#ffffff",
      0.95,
    ) +
      dot(-2.6, -0.6, 1.4, 1.9, INK) +
      dot(2.6, -0.6, 1.4, 1.9, INK) +
      dot(-4.6, 2.4, 1.3, 0.8, "#ff9fc4", 0.8) +
      dot(4.6, 2.4, 1.3, 0.8, "#ff9fc4", 0.8),
    transform,
  );
/** One of its keys, hanging from (0, 0): a bow, a shank, two teeth. */
const KEY = "M-1.5 8.4V20H1.5V18.4H5V15.6H1.5V13.8H4.2V11H1.5V8.4";
const BOW = "M-4 4.6A4 4 0 1 1 4 4.6A4 4 0 1 1 -4 4.6Z";
const key = (transform: string) =>
  group(
    line(KEY, INK, 3.6) +
      line(BOW, INK, 5) +
      flat(KEY, BRASS.light) +
      line(BOW, BRASS.light, 2.2) +
      line("M-3.4 3Q-2 1 0 0.8", BRASS.edge, 1),
    transform,
  );
/** The ring of keys at its belt; one more key for each stage. */
export const keys = (stage: number, transform: string) =>
  group(
    [34, -30, 8, -8]
      .slice(4 - stage - 1)
      .map((turn) => key(`rotate(${turn}) translate(0 5)`))
      .join("") +
      line("M-6 0A6 6 0 1 1 6 0A6 6 0 1 1 -6 0Z", INK, 5) +
      line("M-6 0A6 6 0 1 1 6 0A6 6 0 1 1 -6 0Z", BRASS.light, 2.4),
    transform,
  );
