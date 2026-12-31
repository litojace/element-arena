import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate, rivets } from "../../armor/steel";
import { sewn } from "../../drape";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { robotBody } from "../props/body";
import { CHROME, INK } from "../props/paint";
import { CREAM, KHAKI, MOSS, WOOD } from "./cloth";
import { leaf } from "./sapling";

/** A tin trough of young plants, carried behind. */
const trough = (k: Kit) =>
  [-17, -6, 6, 17]
    .map((x, i) =>
      group(
        group(leaf(), `rotate(${-34 + i * 4})`) +
          group(leaf(), `scale(-1 1) rotate(${-22 - i * 4})`),
        `translate(${x} ${-6 - (i % 2) * 3})`,
      ),
    )
    .join("") +
  dot(6, -17, 4.8, 4.8, INK) +
  dot(6, -17, 3.4, 3.4, "#ffc6da") +
  dot(6, -17, 1.3, 1.3, "#ffe07a") +
  plate(k, "trough", "M-27 -7Q0 -3 27 -7L24 14Q0 19 -24 14Z", WOOD, {
    span: [-25, -6, 25, 16],
    rim: 1.3,
    inner:
      line("M-28 4.4Q0 9 28 4.4", WOOD.deep, 1.8) +
      rivets(
        CHROME,
        [
          [-20, -1],
          [20, -1],
          [-18.4, 10],
          [18.4, 10],
        ],
        1.4,
      ),
  });
export const planter = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? group(trough(k), "translate(100 136)")
    : dir === "left"
      ? group(trough(k), "translate(137 137) rotate(4) scale(.6 1)")
      : "";
/** The pocket it keeps its hand fork and a glove in. */
const POCKET =
  line("M-6 -6V-13", INK, 6) +
  line("M-6 -6V-13", WOOD.light, 3.2) +
  path(
    "M1 -4V-11Q1 -14 3.6 -14Q5.6 -14 6 -11Q9 -13 10.4 -10.4Q11 -8 9.4 -4Z",
    MOSS.light,
    ' stroke-width="1.7"',
  ) +
  path("M-15 -6Q0 -3.4 15 -6V9Q12 14.6 0 14.6Q-12 14.6 -15 9Z", CREAM.base) +
  line("M-15 -1Q0 1.6 15 -1", CREAM.deep, 1.7);
export const gardenerBody = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, {
    paint: KHAKI,
    hips: MOSS,
    worked: (_, on) =>
      dir === "up" ? "" : sewn(POCKET, on.spot(frontOf(dir), 134)),
  });
