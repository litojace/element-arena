import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { BLACK, CYAN, INK, PINK, WHITE } from "./cloth";
import { softLight } from "../props/soft-light";

/** The padded cup, a ring of neon on its shell; `wide`: how far it faces us. */
const cup = (k: Kit, x: number, y: number, wide = 1) =>
  group(
    softLight(k, [0, 0, 23], CYAN) +
      dot(0, 0, 13, 14.4, INK) +
      dot(0, 0, 11, 12.4, BLACK.deep) +
      dot(
        0,
        0,
        9.2,
        10.6,
        k.linear(
          "shell",
          [-7, -9, 7, 9],
          [
            [0, BLACK.light],
            [0.5, BLACK.base],
            [1, BLACK.deep],
          ],
        ),
      ) +
      `<ellipse rx="5.8" ry="6.8" fill="${BLACK.deep}" stroke="${CYAN}" stroke-width="2.8"/>` +
      `<ellipse rx="5.8" ry="6.8" fill="none" stroke="#e8fdff" stroke-width=".9"/>` +
      dot(0, 0, 2.2, 2.6, PINK.base) +
      line("M-7.4 -5.4Q-6 -9 -2.6 -9.8", WHITE, 1.4, 0.85),
    `translate(${x} ${y}) scale(${wide} 1)`,
  );
const band = (d: string) =>
  line(d, INK, 8.6) + line(d, BLACK.base, 5.6) + line(d, BLACK.light, 1.3, 0.8);
/** A cat's ear standing on the band, its inside lit. */
const ear = (x: number, y: number, turn: number, wide = 1) =>
  group(
    path("M-8.4 2.4Q-7 -10 -1.4 -15Q0 -16 1.4 -15Q7 -10 8.4 2.4Z", BLACK.base) +
      flat("M-4.6 .6Q-3.6 -6.4 0 -10.4Q3.6 -6.4 4.6 .6Z", CYAN) +
      flat("M-2.4 .2Q-1.8 -4 0 -6.6Q1.8 -4 2.4 .2Z", "#e8fdff"),
    `translate(${x} ${y}) rotate(${turn}) scale(${wide} 1)`,
  );
const mic = (d: string, x: number, y: number) =>
  line(d, INK, 4) +
  line(d, BLACK.light, 1.9) +
  dot(x, y, 3.8, 3.2, INK) +
  dot(x, y, 2.4, 1.8, PINK.base);
/** The club's headset: a cat's ears on its band, the lights of its rings on. */
export const headset = (k: Kit, dir: RedesignView) =>
  dir === "left"
    ? ear(107, 51, 4, 0.8) +
      band("M114.6 76Q114 61 108 52.6") +
      mic("M112 92Q106 106 94 108.6", 93, 108.6) +
      cup(k, 115, 84, 0.94)
    : ear(80, 53, -19) +
      ear(120, 53, 19) +
      band("M57 80Q55 51.4 100 51.4Q145 51.4 143 80") +
      (dir === "down" ? mic("M142 92Q140 105 124 109.6", 123, 109.6) : "") +
      cup(k, 57, 84, 0.62) +
      cup(k, 143, 84, 0.62);
