import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { lit } from "../../glow";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { BRASS, CHANNEL, COAL, HIDE, INK, STEEL, SUN } from "./cloth";

/** The band the mask turns on, round the head under the horns. */
export const band = (dir: RedesignView) => {
  const edges = ringEdges(
      { head: "cindrake", brow: 72, nape: 80, tall: 7, thick: 1 },
      dir,
    ),
    at = (t: number) =>
      edges(t).map(([x, y]): Pt => [
        100 + (x - 100) * (dir === "left" ? 0.94 : 0.965),
        y,
      ]);
  const strap =
    path(
      `${smooth(at(0), false)}${smooth([...at(1)].reverse(), false).replace("M", "L")}Z`,
      HIDE.base,
    ) + line(smooth(at(0.3).slice(1, -1), false), HIDE.light, 1.3, 0.8);
  if (dir !== "up") return strap;
  const [x, y] = at(0.5)[4];
  return (
    strap +
    path(
      `M${x - 6.4} ${y - 5.4}H${x + 6.4}V${y + 5.4}H${x - 6.4}Z`,
      BRASS.mid,
      ' stroke-width="1.8"',
    ) +
    line(`M${x} ${y - 3}V${y + 3}`, INK, 1.8)
  );
};
/**
 * A welder's mask, turned up out of its face: seen from below, so its dark
 * window lies high on the brow and what is left of the sun's light is in it.
 */
const plate = (k: Kit) =>
  k.form(
    "M-25 7Q-28 -8 -20 -17Q-10 -24 0 -24Q10 -24 20 -17Q28 -8 25 7Q14 5.6 0 5.6Q-14 5.6 -25 7Z",
    clothFill(k, "mask", STEEL, [-24, -22, 24, 6]),
    flat("M-30 2Q0 -8 30 2V12H-30Z", STEEL.deep, 0.35) +
      line("M-19.6 -14Q-10 -21 0 -21Q10 -21 19.6 -14", "#ffffff", 1.7, 0.7),
  ) +
  k.form(
    "M-15.4 -14.6Q0 -20 15.4 -14.6Q17.4 -9 15.6 -4.6Q0 -8.6 -15.6 -4.6Q-17.4 -9 -15.4 -14.6Z",
    CHANNEL,
    lit(
      flat(
        "M-13.4 -13Q0 -17.6 13.4 -13Q15 -9.6 13.8 -7Q0 -10.4 -13.8 -7Q-15 -9.6 -13.4 -13Z",
        k.linear(
          "window",
          [-12, -14, 12, -6],
          [
            [0, "#fff0b0"],
            [0.4, SUN],
            [1, "#ff7a1f"],
          ],
        ),
      ),
      SUN,
    ) + line("M-9 -11.4L-5 -14.6M-5 -10.6L-1.6 -14.4", "#ffffff", 1.5, 0.85),
  ) +
  [-21.4, 21.4]
    .map((x) => dot(x, 0.4, 2.2, 2.2, INK) + dot(x, 0.2, 1.3, 1.3, BRASS.mid))
    .join("");
/** In profile it stands off the brow like a raised lid. */
const plateSide = (k: Kit) =>
  k.form(
    "M20 11Q8 6 -8 8.6Q-19 11 -24 7Q-25 -4 -14 -13Q-1 -25 14 -19Q24 -11 25 4Q25 10 20 11Z",
    clothFill(k, "mask", STEEL, [-22, -16, 24, 8]),
    flat("M-30 6Q0 -3 30 4V16H-30Z", STEEL.deep, 0.4) +
      line("M-19 -4Q-10 -13 2 -16", "#ffffff", 1.8, 0.75),
  ) +
  k.form(
    "M-18.6 -3Q-12 -11 -3 -13.8L0 -6Q-9 -3 -14.6 3.6Q-20 2 -18.6 -3Z",
    CHANNEL,
    lit(
      flat(
        "M-16.6 -2.4Q-11 -9 -4.6 -11.2L-2.8 -7Q-10 -4 -14.8 1.2Q-17.6 .4 -16.6 -2.4Z",
        k.linear(
          "window",
          [-18, 0, 0, -14],
          [
            [0, "#ff7a1f"],
            [0.6, SUN],
            [1, "#fff0b0"],
          ],
        ),
      ),
      SUN,
    ),
  );
const pivot = (x: number, y: number, wide = 1) =>
  group(
    dot(0, 0, 5.8, 5.8, INK) +
      dot(0, 0, 4.4, 4.4, BRASS.mid) +
      dot(0, 0, 1.7, 1.7, COAL.deep) +
      dot(-1.4, -2, 1.2, 0.9, BRASS.lit),
    `translate(${x} ${y}) scale(${wide} 1)`,
  );
/** Before the flame, which rises behind it. */
export const mask = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  if (dir === "left")
    return (
      group(plateSide(k), "translate(79 57) rotate(-9) scale(.96)") +
      pivot(98, 66)
    );
  return (
    group(plate(k), "translate(100 66)") +
    pivot(73.6, 70.6, 0.8) +
    pivot(126.4, 70.6, 0.8)
  );
};
