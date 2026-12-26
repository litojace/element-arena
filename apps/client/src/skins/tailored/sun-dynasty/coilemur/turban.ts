import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { browRun } from "../circlet";
import { headGrown } from "../head-cloth";
import { GOLD } from "../metal";
import { COTTON, INK, TEAL } from "./cloth";

/**
 * A long cotton cloth wound over the whole crown of the head: each turn climbs
 * a little above the last, and in front one strand crosses the others.
 */
const LIFT = 2,
  THICK = 1.2,
  TALL = 6;
/** How far each turn's upper edge is above the foot. */
const TURNS = [6.4, 13, 19.4, 25.4];
/** The strand that crosses in front, from its low end to its high one. */
const CROSSING: Partial<Record<RedesignView, string>> = {
  down: "M58 76Q84 70 104 56Q118 47 134 45L142 52Q122 55 110 64Q92 76 66 79Z",
  left: "M50 72Q66 68 78 56Q88 47 100 43L108 49Q96 54 88 62Q76 73 56 76Z",
};
const PIN: Partial<Record<RedesignView, readonly [Pt, number]>> = {
  down: [[100, 55], 1],
  left: [[69, 57], 0.76],
};
const pin = ([[x, y], across]: readonly [Pt, number]) => {
  const feather = "M0 -4Q-8 -16 -2.4 -27Q7 -20 5 -8Z";
  return `<g transform="translate(${x} ${y}) scale(${across} 1)">${
    path(feather, TEAL.base) +
    line("M1 -5Q-1.4 -15 -1.4 -23", TEAL.light, 1.3) +
    dot(0, 0, 7.6, 8, INK) +
    dot(0, 0, 6.2, 6.6, GOLD.base) +
    dot(-0.6, -0.6, 5, 5.4, GOLD.lit) +
    lit(
      dot(0, 0, 4, 4.4, TEAL.base) + dot(-1.3, -1.5, 1.3, 1.2, "#ffffff", 0.95),
      TEAL.base,
      "pulse",
    )
  }</g>`;
};
/** One turn's edge: a crease, its shade below and the light on its roll. */
const turn = (d: string) =>
  `<g transform="translate(0 1.6)">${line(d, COTTON.base, 2.6)}</g>` +
  `<g transform="translate(0 2.8)">${line(d, COTTON.light, 1.4, 0.95)}</g>` +
  `<g transform="translate(0 -1.3)">${line(d, COTTON.deep, 2.4, 0.6)}</g>` +
  line(d, COTTON.ink, 1.4, 0.95);
export const turban = (dir: RedesignView) => (k: Kit) => {
  const edge = (up: number) => smooth(browRun(dir, LIFT + up), false),
    foot = edge(0),
    above = `${foot}V0H20Z`,
    at = PIN[dir],
    crossing = CROSSING[dir];
  return (
    k.cut(
      flat(above, INK) + line(foot, INK, 5.2),
      headGrown(dir, THICK + 1.7, TALL + 1.7),
    ) +
    k.cut(
      k.cut(
        flat(above, clothFill(k, "turban", COTTON, [58, 40, 148, 82])) +
          TURNS.map((up) => turn(edge(up))).join("") +
          (crossing
            ? path(
                crossing,
                clothFill(k, "strand", COTTON, [60, 46, 130, 78]),
                ` stroke="${COTTON.ink}" stroke-width="1.4"`,
              ) +
              line(
                dir === "down"
                  ? "M64 76.6Q90 71.4 107 59.6Q120 50.6 136 48.6"
                  : "M54 73.6Q71 69.6 83 58.6Q92 50.6 103 46.6",
                COTTON.deep,
                1.1,
                0.7,
              )
            : "") +
          flat(
            above,
            k.radial(
              "turbanlight",
              [80, 46, 76],
              [
                [0, "#ffffff", 0.35],
                [0.42, "#ffffff", 0],
                [0.62, COTTON.deep, 0],
                [1, COTTON.deep, 0.7],
              ],
            ),
          ) +
          `<g transform="translate(0 -1.6)">${line(foot, COTTON.deep, 2.4, 0.6)}</g>`,
        above,
      ),
      headGrown(dir, THICK, TALL),
    ) +
    (at ? pin(at) : "")
  );
};
