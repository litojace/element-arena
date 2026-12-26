import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { onTheWing } from "../../../carry-strap";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { INK, PAPER, SKY, WINE } from "./cloth";

const cloud = (x: number, y: number, s: number) =>
  group(
    flat(
      "M-6 2Q-8 -1.6 -4.4 -2.4Q-3 -6 .6 -4.4Q4 -5.4 4.6 -2Q7.6 -.6 6 2Z",
      "#ffffff",
    ) +
      line(
        "M-6 2Q-8 -1.6 -4.4 -2.4Q-3 -6 .6 -4.4Q4 -5.4 4.6 -2Q7.6 -.6 6 2Z",
        SKY,
        1.1,
      ),
    `translate(${x} ${y}) scale(${s})`,
  );
/** What is drawn on it: winds, clouds and the way to a star. */
const drawnSky =
  cloud(-6, -24, 1) +
  cloud(8, -9, 0.9) +
  line("M-10 -5.6Q-4 -14 2 -14.4Q9 -15 8.6 -22", WINE.base, 1.7) +
  `<path d="M-10 -5.6Q-4 -14 2 -14.4Q9 -15 8.6 -22" fill="none" stroke="${PAPER.base}" stroke-width="2.2" stroke-dasharray="1.8 2.6"/>` +
  flat(
    "M8.6 -29L10 -25.4L13.6 -24L10 -22.6L8.6 -19L7.2 -22.6L3.6 -24L7.2 -25.4Z",
    "#e8a32c",
  ) +
  dot(-10, -5.6, 1.7, 1.7, WINE.base);
/** A chart half unrolled, its lower roll along (0, 0). */
const chart = (k: Kit, face: boolean) => {
  const roll = (y: number, name: string) =>
    k.form(
      `M-18 ${y - 3.6}H18Q20.4 ${y} 18 ${y + 3.6}H-18Q-20.4 ${y} -18 ${y - 3.6}Z`,
      k.linear(
        name,
        [0, y - 4, 0, y + 4],
        [
          [0, PAPER.light],
          [0.5, PAPER.base],
          [1, PAPER.deep],
        ],
      ),
      dot(-18, y, 1.5, 2.4, PAPER.deep) + dot(18, y, 1.5, 2.4, PAPER.deep),
    );
  return (
    k.form(
      "M-15.4 0Q-14 -16 -15.4 -32H15.4Q14 -16 15.4 0Z",
      clothFill(k, "chart", PAPER, [-14, -30, 14, 0]),
      flat("M-18 -32H18V-26H-18ZM-18 -7H18V0H-18Z", PAPER.deep, 0.35) +
        (face ? drawnSky : ""),
    ) +
    roll(-33, "rollTop") +
    roll(0, "rollLow")
  );
};
/** A feather of the wing, folded over the lower roll. */
const feather =
  path("M12 7Q8 -7 -6 -9Q-12 -6 -9 0Q-3 8 5 10Q10 10.6 12 7Z", "#a97350") +
  line("M9 6Q2 -2 -6 -5", "#f3d3b2", 1.3) +
  line("M2 -4.6L1 -1.4M6 0L4 3", INK, 1.1, 0.7);
const AT: Record<RedesignView, string> = {
  down: "translate(42 155) rotate(-10)",
  left: "translate(57 155) rotate(-14) scale(.86 1)",
  up: "translate(158 155) rotate(10)",
};
/** In the wing, on its own layer, so it goes with it. */
export const skyChart = (k: Kit, dir: RedesignView) =>
  onTheWing(
    slungProp("sky-chart", group(chart(k, dir !== "up") + feather, AT[dir])),
  );
