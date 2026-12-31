import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { lightSeam } from "../kit/light";
import { CHANNEL, EMBER, HEAL, INK, STEEL, TEAL, WHITE } from "./cloth";
import { flameHeart } from "./heart";

/** The first-aid pack: a round-cornered case with two rolls of bandage on top. */
const pack = (k: Kit) =>
  [-9.4, 9.4]
    .map(
      (x) =>
        dot(x, -20, 9, 7, INK) +
        dot(x, -20, 7.4, 5.4, WHITE.base) +
        `<ellipse cx="${x}" cy="-20" rx="4.4" ry="3" fill="none" stroke="${WHITE.deep}" stroke-width="1.3"/>` +
        dot(x, -20, 1.4, 1, TEAL.deep),
    )
    .join("") +
  k.form(
    "M-20 -16Q0 -19 20 -16Q24 -15 24 -10V9Q24 15 18 15.6Q0 18 -18 15.6Q-24 15 -24 9V-10Q-24 -15 -20 -16Z",
    clothFill(k, "pack", TEAL, [-22, -16, 22, 14]),
    lightSeam("M-26 8.6Q0 12.4 26 8.6", HEAL, CHANNEL, 1.6) +
      line("M-21 -11Q0 -14 21 -11", TEAL.light, 1.3, 0.8),
  ) +
  dot(0, -1, 10.6, 10.6, INK) +
  dot(0, -1, 9, 9, "#ffffff") +
  group(flameHeart(6), "translate(0 .2)");
export const firstAid = (k: Kit, dir: RedesignView) =>
  slungProp(
    "first-aid",
    group(
      pack(k),
      dir === "up"
        ? "translate(100 137)"
        : "translate(127 135) rotate(5) scale(.5 1)",
    ),
  );
/** The sling it hangs from round the neck, when both paws are busy. */
const SLING = "M-4 -19Q-14 -26 -19 -37M4 -19Q14 -26 19 -37";
/** A round flask with an ember alight in it, stopped with cork. */
export const emberFlask = (k: Kit) =>
  line(SLING, INK, 5) +
  line(SLING, TEAL.base, 2.8) +
  k.form(
    "M-4.6 -22H4.6V-13Q13.6 -9 13.6 2Q13 14.6 0 15Q-13 14.6 -13.6 2Q-13.6 -9 -4.6 -13Z",
    k.linear(
      "flask",
      [-12, -14, 12, 14],
      [
        [0, "#ffffff"],
        [0.5, "#e2fbf4"],
        [1, "#9fd8cf"],
      ],
    ),
    lit(
      flat(
        "M-20 0Q-7 -4 0 0Q7 4 20 0V20H-20Z",
        k.linear(
          "ember",
          [0, -2, 0, 15],
          [
            [0, EMBER.lit],
            [0.5, EMBER.mid],
            [1, EMBER.deep],
          ],
        ),
      ) +
        dot(-4, 6, 1.7, 1.7, EMBER.lit) +
        dot(5, 9, 1.4, 1.4, EMBER.lit) +
        dot(2, -5, 1.4, 1.4, EMBER.mid),
      EMBER.mid,
    ) + line("M-9.4 4Q-10.4 -6 -4.6 -9.6", "#ffffff", 2.6),
  ) +
  path(
    "M-6 -20.6Q0 -18.6 6 -20.6V-17Q0 -15 -6 -17Z",
    STEEL.mid,
    ' stroke-width="1.7"',
  ) +
  path("M-4 -28H4L3.6 -21H-3.6Z", "#c98a52", ' stroke-width="1.8"') +
  line("M-2 -26V-23", "#f0c190", 1.3);
