import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate, rivets } from "../../armor/steel";
import { sewn } from "../../drape";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { robotBody } from "../props/body";
import { CHROME, INK } from "../props/paint";
import { CREAM, LEMON, MINT } from "./cloth";

/** A speaker for its beeps: a round grille with a button under it. */
const SPEAKER =
  dot(0, 0, 11.4, 11.4, INK) +
  dot(0, 0, 9.8, 9.8, CREAM.base) +
  line("M-6 -3.4H6M-7 0H7M-6 3.4H6", INK, 1.8) +
  line("M-7 -6Q-4 -8.8 0 -8.8", "#ffffff", 1.3) +
  dot(-4.6, 15.4, 2.7, 2.7, INK) +
  dot(-4.6, 15.4, 1.6, 1.6, LEMON.base) +
  dot(4.6, 15.4, 2.7, 2.7, INK) +
  dot(4.6, 15.4, 1.6, 1.6, CHROME.base);
/** The key a wind-up toy is wound with, on its back. */
const KEY =
  path(
    "M-2.4 -3Q-15 -13 -16 0Q-15 13 -2.4 3H2.4Q15 13 16 0Q15 -13 2.4 -3Z",
    LEMON.base,
    "",
  ) +
  path(
    "M-6 -2.4Q-11 -5.6 -11.4 0Q-11 5.6 -6 2.4ZM6 -2.4Q11 -5.6 11.4 0Q11 5.6 6 2.4Z",
    MINT.deep,
    ' stroke-width="1.6"',
  ) +
  dot(0, 0, 4.2, 4.2, INK) +
  dot(0, 0, 2.8, 2.8, CHROME.base);
/** A skirt of tin like a little bell, its panels riveted at the hem. */
const BELL = {
  front:
    "M73 147.4Q100 155 127 147.4Q132 156 138.4 163.4Q121 171.6 100 171.6Q79 171.6 61.6 163.4Q68 156 73 147.4Z",
  side: "M75 147.4Q101 155 126.4 147.4Q131 156 137 163.4Q120 171.6 101 171.6Q82 171.6 65 163.4Q71 156 75 147.4Z",
};
const bell = (k: Kit, dir: RedesignView) => {
  const side = dir === "left",
    c = side ? 101 : 100,
    hem = side
      ? "M65.6 161.6Q82 169.4 101 169.4Q120 169.4 136.4 161.6"
      : "M62.4 161.6Q79 169.4 100 169.4Q121 169.4 137.6 161.6";
  return plate(k, "bell", side ? BELL.side : BELL.front, MINT, {
    span: [66, 150, 134, 166],
    rim: 0,
    inner:
      [-20, 0, 20]
        .map(
          (x) =>
            line(`M${c + x * 0.8} 148L${c + x * 1.24} 172`, MINT.deep, 1.7) +
            line(
              `M${c + x * 0.8 - 1.4} 148L${c + x * 1.24 - 1.4} 172`,
              MINT.edge,
              0.9,
              0.7,
            ),
        )
        .join("") +
      line(hem, INK, 7.4) +
      line(hem, CREAM.base, 5.2) +
      rivets(
        CHROME,
        [-31, -21, -10.6, 0, 10.6, 21, 31].map((x) => [
          c + x,
          169.4 - (x / 36) ** 2 * 7,
        ]),
        1.2,
      ),
  });
};
export const signalBody = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, {
    paint: MINT,
    worked: (_, on) =>
      dir === "up" ? "" : sewn(SPEAKER, on.spot(frontOf(dir), 127)),
  }) +
  bell(k, dir) +
  (dir === "up" ? `<g transform="translate(100 134)">${KEY}</g>` : "");
