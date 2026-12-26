import {
  dot,
  flat,
  group,
  line,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import type { Kit } from "../../types";
import { closeCap, type CloseCap } from "../props/close-cap";
import { star } from "../props/star";
import { BLUE, GOLD, INK, STEEL, WHITE } from "./cloth";

/** The soft comms cap worn under a helmet: blue sides, a white middle. */
const CAP: CloseCap = {
  head: "voltkit",
  cloth: WHITE,
  brow: 66,
  nape: 84,
  top: 49,
  past: 1.4,
  worn: (k, { rib, edge, round }, dir) => {
    const panel = (u: number, out: number) => {
      const run = rib(u);
      return `${smooth(run, false)}L${out} 100L${out} 40Z`;
    };
    const blue = clothFill(k, "panel", BLUE, [60, 50, 140, 78]);
    const parts =
      dir === "left"
        ? flat(panel(-0.1, 160), blue) + seam(rib(-0.1), BLUE, 1.6)
        : flat(panel(-0.5, 30) + panel(0.5, 170), blue) +
          seam(rib(-0.5), BLUE, 1.6) +
          seam(rib(0.5), BLUE, 1.6);
    return (
      parts +
      line(smooth(edge, false), INK, 7.4, 0.5) +
      line(smooth(edge, false), GOLD, 5) +
      (dir === "up"
        ? ""
        : group(
            flat(star(5.4), BLUE.base),
            `translate(${round.spot(dir === "left" ? -0.3 : 0, 58).x.toFixed(1)} 58) scale(${dir === "left" ? 0.7 : 1} 1)`,
          ))
    );
  },
};
/** A cushioned earphone, a star on its shell. */
const earphone = (k: Kit, x: number, y: number, wide = 1) =>
  group(
    dot(0, 0, 11.4, 11.4, INK) +
      dot(0, 0, 9.6, 9.6, BLUE.deep) +
      dot(
        0,
        0,
        7.8,
        7.8,
        k.linear(
          "phone",
          [-6, -7, 6, 7],
          [
            [0, "#ffffff"],
            [0.6, STEEL],
            [1, "#8c98bd"],
          ],
        ),
      ) +
      flat(star(5), BLUE.base) +
      dot(-3.4, -5, 1.6, 1.1, "#ffffff"),
    `translate(${x} ${y}) scale(${wide} 1)`,
  );
/** Its microphone, on a thin arm along the cheek, below the mouth's corner. */
const boom = (d: string, x: number, y: number) =>
  line(d, INK, 4.2) +
  line(d, STEEL, 2.2) +
  dot(x, y, 4, 3.4, INK) +
  dot(x, y, 2.6, 2, "#5b6796") +
  dot(x - 0.8, y - 0.7, 0.8, 0.6, "#ffffff");
export const commsCap = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, CAP) +
  (dir === "left"
    ? boom("M118 88Q112 104 96 108", 95, 108) + earphone(k, 119, 84)
    : (dir === "down" ? boom("M142 88Q141 103 124 109", 123, 109) : "") +
      earphone(k, 57, 84, 0.72) +
      earphone(k, 143, 84, 0.72));
