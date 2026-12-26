import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, sewn } from "../../drape";
import type { Kit } from "../../types";

/**
 * Talavera: tin-glazed ware, milky white, painted in cobalt with a little
 * yellow and green.
 */
export const GLAZE = { lit: "#ffffff", base: "#f4f2e8", deep: "#9fabc9" };
export const COBALT = "#2a4fb5",
  NIGHT = "#1b2c74",
  SKY = "#6f9be6",
  YELLOW = "#f3b52f",
  LEAF = "#3c9a68";
export const glaze = (
  k: Kit,
  name: string,
  span: readonly [number, number, number, number],
) =>
  k.linear(name, span, [
    [0, GLAZE.lit],
    [0.5, GLAZE.base],
    [1, GLAZE.deep],
  ]);
/** A flower as the painters lay it: six cobalt petals round a yellow heart. */
export const flower = (r = 5) =>
  Array.from({ length: 6 }, (_, i) =>
    group(
      flat(
        `M0 0Q${-r * 0.42} ${-r * 0.7} 0 ${-r}Q${r * 0.42} ${-r * 0.7} 0 0Z`,
        i % 2 ? SKY : COBALT,
      ),
      `rotate(${i * 60})`,
    ),
  ).join("") +
  dot(0, 0, r * 0.32, r * 0.32, NIGHT) +
  dot(0, 0, r * 0.24, r * 0.24, YELLOW);
/** A square tile, 9 across: a flower, and a quarter ring in each corner. */
export const tile = () =>
  flat("M-4.6 -4.6H4.6V4.6H-4.6Z", GLAZE.base) +
  line(
    "M-4.4 -1.6A2.8 2.8 0 0 0 -1.6 -4.4M4.4 -1.6A2.8 2.8 0 0 1 1.6 -4.4M-4.4 1.6A2.8 2.8 0 0 1 -1.6 4.4M4.4 1.6A2.8 2.8 0 0 0 1.6 4.4",
    YELLOW,
    1.3,
  ) +
  flower(3.5) +
  line("M-4.6 -4.6H4.6V4.6H-4.6Z", COBALT, 1);

/** A small potbellied jar with one ear, its ear's middle at (0, 0), belly to the left. */
export const jar = (k: Kit) =>
  line("M-7 -7.6Q3.4 -9.4 2.2 1.4Q1 7 -7 7", NIGHT, 5.2) +
  line("M-7 -7.6Q3.4 -9.4 2.2 1.4Q1 7 -7 7", GLAZE.base, 2.6) +
  k.form(
    "M-24 -11.6H-9Q-8.4 -8.6 -6.6 -6.4Q-2.4 -1 -4.4 5.6Q-6.4 11.4 -10 13.4H-23Q-26.6 11.4 -28.6 5.6Q-30.6 -1 -26.4 -6.4Q-24.6 -8.6 -24 -11.6Z",
    glaze(k, "jar", [-28, -6, -4, 6]),
    line("M-26 -7.4Q-16.5 -5 -7 -7.4M-27 9Q-16.5 12.4 -6 9", COBALT, 1.7) +
      group(flower(6.6), "translate(-17 1)") +
      flat(
        "M-27.6 1Q-25.6 -3.6 -23.8 .6Q-25 3.6 -27.6 1ZM-5.6 1Q-7.6 -3.6 -9.8 .6Q-8.6 3.6 -5.6 1Z",
        LEAF,
      ),
  ) +
  path(
    "M-25.6 -13.4Q-16.5 -16.4 -7.4 -13.4Q-7 -10.6 -8.6 -10.2Q-16.5 -7.8 -24.4 -10.2Q-26 -10.6 -25.6 -13.4Z",
    COBALT,
    ' stroke-width="1.6"',
  ) +
  dot(-23, -3, 1.4, 3, "#ffffff", 0.8);

/** A bowl worn upside down as a hat: the skull's shape, its foot ring on top. */
const MIDDLE: Record<RedesignView, number> = { down: 100, left: 99.4, up: 100 };
const FOOT = 43.6,
  DOME = 48.6,
  RIM = 63;
const HALF = 41;
export const bowlHat = (k: Kit, dir: RedesignView) => {
  const m = MIDDLE[dir],
    sag = dir === "left" ? 4.6 : 5.4;
  const on = drape([
    [DOME, m - 15, m + 15, 2],
    [52.4, m - 27.6, m + 27.6, 3.4],
    [57.4, m - 35.4, m + 35.4, 4.6],
    [RIM, m - HALF, m + HALF, sag],
  ]);
  const turn = dir === "left" ? 0.1 : 0;
  const dome =
    `M${m - HALF} ${RIM}Q${m - 38} 60 ${m - 35.4} 57.2Q${m - 30} 49.4 ${m - 14} 47.2H${m + 14}Q${m + 30} 49.4 ${m + 35.4} 57.2Q${m + 38} 60 ${m + HALF} ${RIM}` +
    `Q${m + 22} ${RIM + sag * 1.5} ${m} ${RIM + sag * 1.5}Q${m - 22} ${RIM + sag * 1.5} ${m - HALF} ${RIM}Z`;
  const petals = [-0.72, -0.36, 0, 0.36, 0.72].map((u) => u + turn);
  return {
    /** The far wall of its foot ring, behind the sprout. */
    ring: path(
      `M${m - 13} ${FOOT}A13 3 0 0 1 ${m + 13} ${FOOT}V${DOME}H${m - 13}Z`,
      NIGHT,
    ),
    bowl:
      k.form(
        dome,
        glaze(k, "bowl", [m - 30, 50, m + 34, 66]),
        line(on.level(RIM - 1.6), COBALT, 4.6) +
          line(on.level(RIM - 1.4), YELLOW, 1.3) +
          line(on.level(52), COBALT, 1.3) +
          petals.map((u) => sewn(flower(5.4), on.spot(u, 56))).join("") +
          petals
            .slice(1)
            .map((u) =>
              sewn(
                flat("M0 -3Q2 0 0 3Q-2 0 0 -3Z", LEAF),
                on.spot(u - 0.18, 56.2),
              ),
            )
            .join("") +
          dot(m - 20, 53, 6, 2, "#ffffff", 0.7),
      ) +
      path(
        `M${m - 13} ${FOOT}Q${m} ${FOOT + 5.6} ${m + 13} ${FOOT}L${m + 14.4} 48.2Q${m} 53.6 ${m - 14.4} 48.2Z`,
        glaze(k, "foot", [m - 12, 46, m + 12, 52]),
      ) +
      line(`M${m - 12.6} 46.6Q${m} 51.6 ${m + 12.6} 46.6`, COBALT, 1.6),
  };
};
