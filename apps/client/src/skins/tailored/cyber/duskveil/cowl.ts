import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { roundFace } from "../../wraith";
import { CHROME, INK } from "../props/paint";
import { LILAC, VIOLET } from "./cloth";

/** An aerial with a ball on its end, on a round foot. */
const aerial = (lean: number) =>
  group(
    line("M0 0V-21", INK, 4.6) +
      line("M0 0V-21", CHROME.base, 2.2) +
      dot(0, -22.6, 4, 4, INK) +
      dot(0, -22.6, 2.8, 2.8, LILAC.base) +
      dot(-0.8, -23.4, 1, 0.9, "#ffffff") +
      path(
        "M-6 1.6Q-5 -4 0 -4Q5 -4 6 1.6Q0 3.6 -6 1.6Z",
        VIOLET.light,
        ' stroke-width="1.9"',
      ),
    `rotate(${lean})`,
  );
/** The frame of the screen its face looks out of. */
const frame = (side: "side" | "front") => {
  const d = roundFace(side, 3.4);
  return (
    line(d, INK, 9.4) +
    line(d, CHROME.deep, 6.4) +
    line(d, CHROME.base, 4.6) +
    line(d, CHROME.edge, 1.2, 0.8)
  );
};
/** Round the hood, from ear to ear, where its panels are bolted. */
const vents = "M-6 -5H6M-6 0H6M-6 5H6";
export const cowl = (_: Kit, dir: RedesignView) => {
  if (dir === "up")
    return (
      group(aerial(-24), "translate(61 70)") +
      group(aerial(24), "translate(139 70)")
    );
  if (dir === "left")
    return (
      frame("side") +
      group(aerial(30), "translate(131 65)") +
      group(line(vents, INK, 2.4), "translate(127 92)")
    );
  return (
    frame("front") +
    group(aerial(-24), "translate(61 70)") +
    group(aerial(24), "translate(139 70)")
  );
};
