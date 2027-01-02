import { clothFront, edgeOn, roundShape } from "../../props/edge-on";
import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import { softLight } from "../../neon-campus/props/soft-light";
import { sides } from "../../props/tilted-ring";
import { capBill } from "../../stars-stripes/props/cap-bill";
import type { Kit } from "../../types";
import { BRASS } from "../props/metal";
import { INK, LAMP, NAVY, RED, WHITE } from "./cloth";

const Y = 62,
  BAND = 9,
  TOP = 38;
/** A buoy's lamp in its cage, lit, standing on (0, 0). */
const buoy = (k: Kit) =>
  softLight(k, [0, -9, 19], LAMP) +
  path(
    "M-8 2L-6 -4H6L8 2Q0 5 -8 2Z",
    clothFill(k, "foot", BRASS, [-8, -4, 8, 3]),
  ) +
  k.form(
    "M-5.6 -3V-10Q-5.6 -16 0 -16Q5.6 -16 5.6 -10V-3Q0 -1.4 -5.6 -3Z",
    k.radial(
      "lamp",
      [-1, -9, 9],
      [
        [0, "#fff3d8"],
        [0.4, LAMP],
        [1, RED.base],
      ],
    ),
    line("M-2.8 -6V-10.6Q-2.6 -13 -1 -13.6", "#ffffff", 1.5, 0.95),
  ) +
  line("M-6.4 -8.6Q0 -6.6 6.4 -8.6M0 -16V-3", INK, 1.5);
/** A captain's cap: a full white crown, a navy band, a stiff bill. */
export const buoyCap = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("sunbara", dir, Y),
    m = (a + b) / 2,
    half = (b - a) / 2;
  const on = drape([
    [Y - BAND, a + 1, b - 1, 5],
    [Y + 1, a - 1, b + 1, 5],
  ]);
  const rim: Pt[] = [
    [m - half - 2, Y - BAND + 1],
    [m - half - 10, Y - BAND - 7],
    [m - half * 0.7, TOP + 2],
    [m, TOP - 1],
    [m + half * 0.7, TOP + 2],
    [m + half + 10, Y - BAND - 7],
    [m + half + 2, Y - BAND + 1],
  ];
  const anchorless =
    dot(0, 0, 5, 5, INK) +
    dot(0, 0, 3.8, 3.8, BRASS.base) +
    dot(0, 0, 1.8, 1.8, RED.base);
  const badge = on.spot(0, Y - 4);
  return (
    `<g transform="translate(${m} ${TOP + 1})">${buoy(k)}</g>` +
    `<g data-hat="worn">${
      k.form(
        `${smooth(rim, false)}Q${m} ${Y + 1} ${rim[0].join(" ")}Z`,
        clothFill(k, "crown", WHITE, [m - half - 8, TOP, m + half + 8, Y - 4]),
        flat(
          `M${m - half - 9} ${Y - BAND - 6}Q${m} ${Y - 1} ${m + half + 9} ${Y - BAND - 6}V${Y + 4}H${m - half - 9}Z`,
          WHITE.deep,
          0.4,
        ) +
          line(
            `M${m - half * 0.7} ${TOP + 7}Q${m} ${TOP + 3} ${m + half * 0.2} ${TOP + 4.4}`,
            "#ffffff",
            2.4,
            0.9,
          ),
      ) +
      k.form(
        on.band(Y - BAND, Y + 1),
        clothFill(k, "capband", NAVY, [a, Y - BAND, b, Y]),
        line(on.level(Y - 1.4), BRASS.base, 2) +
          line(on.level(Y - BAND + 2), NAVY.light, 1.1, 0.7),
      ) +
      capBill(k, dir, { edge: on.along(Y + 0.6) }, { cloth: NAVY, long: 15 }) +
      (dir === "up"
        ? ""
        : dir === "left"
          ? edgeOn(clothFront(on, Y - 5), {
              shape: roundShape(4.6),
              wall: BRASS.deep,
              face: anchorless,
              deep: 1.8,
              wide: 0.54,
            })
          : `<g transform="translate(${badge.x} ${badge.y})">${anchorless}</g>`)
    }</g>`
  );
};
