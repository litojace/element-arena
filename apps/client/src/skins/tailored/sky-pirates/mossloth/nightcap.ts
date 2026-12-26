import { dot, group, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fur } from "../../stars-stripes/props/fur";
import type { Kit } from "../../types";
import { roundCap, roundCapPlaces, type RoundCap } from "../kit/round-cap";
import { INK, NIGHT, RED, WOOL } from "./cloth";

const RINGS = "#fff3e0";
const CAP: RoundCap = {
  head: "mossloth",
  cloth: RED,
  brow: 63,
  nape: 71,
  top: 33,
  worn: ({ level }) =>
    line(level(13), RINGS, 3.4) + line(level(24), RINGS, 3.4),
};
/** The long end of it, fallen over to its left with a ball of wool on it. */
const END = {
  shape:
    "M88 40Q112 25 136 38Q153 51 156 84Q151 89 145 86Q141 63 127 55Q111 47 88 40Z",
  rings: "M118 29Q114 40 116 53M146 47Q138 53 134 61M155 66Q147 67 141 71",
  shine: "M112 36Q128 36 139 48",
};
const fallen = (k: Kit) =>
  k.form(
    END.shape,
    clothFill(k, "end", RED, [100, 36, 156, 84]),
    line(END.rings, RINGS, 3.4) + line(END.shine, RED.light, 2, 0.6),
  ) +
  dot(151, 90, 9.4, 9.2, INK) +
  dot(151, 90, 7.9, 7.7, WOOL.base) +
  line(
    "M146.4 88Q148 84.6 151.4 84.4M148 93.4Q150 95 153 94.4M152 88.4Q155 89 156 91.6",
    WOOL.shade,
    1.6,
  );
const FALLEN: Record<RedesignView, string> = {
  down: "",
  left: "translate(4 1)",
  up: "translate(200 0) scale(-1 1)",
};
/** A sleep mask pushed up on the brow, two eyes asleep worked on it. */
const mask = (k: Kit) =>
  k.form(
    "M-24 -5Q-14 -11 0 -8Q14 -11 24 -5Q26 4 17 8Q7 10 0 4Q-7 10 -17 8Q-26 4 -24 -5Z",
    clothFill(k, "mask", NIGHT, [-24, -8, 24, 8]),
    line("M-21 -4.6Q-12 -8.6 -2 -6.4", NIGHT.light, 1.5, 0.8),
  ) +
  line(
    "M-18 -.6Q-12.6 4 -7 -.4M-15.6 2.4L-17 5M-11.6 3L-11.4 5.6M18 -.6Q12.6 4 7 -.4M15.6 2.4L17 5M11.6 3L11.4 5.6",
    "#ffe9a8",
    1.7,
  );
export const nightcap = (k: Kit, dir: RedesignView) => {
  const { edge } = roundCapPlaces(dir, CAP),
    cuff = smooth([...edge], false),
    strap = smooth(
      edge.map(([x, y]) => [x, y - 7]),
      false,
    );
  return (
    roundCap(k, dir, CAP) +
    group(fallen(k), FALLEN[dir]) +
    line(strap, INK, 6.4) +
    line(strap, NIGHT.base, 3.6) +
    fur(cuff, 7.4, WOOL) +
    (dir === "up"
      ? ""
      : group(
          mask(k),
          dir === "left"
            ? "translate(80 57) rotate(4) scale(.62 1.04)"
            : "translate(100 57) scale(1.06)",
        ))
  );
};
