import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { headBand } from "../kit/head-band";
import { corpsStar, starPath } from "../kit/light";
import { BRASS, INK, SKY, STARLIGHT, VIOLET } from "./cloth";

const BAND: TiltedRing = {
  head: "mystowl",
  brow: 68,
  nape: 74,
  tall: 7,
  thick: 1.2,
};
/** An astrolabe: a brass rim marked in hours, the sky under a turning rete. */
const dial = () => {
  const spokes = (from: number, to: number, count: number) =>
    Array.from({ length: count }, (_, i) => {
      const a = (Math.PI * 2 * i) / count;
      return `M${(Math.cos(a) * from).toFixed(1)} ${(Math.sin(a) * from).toFixed(1)}L${(Math.cos(a) * to).toFixed(1)} ${(Math.sin(a) * to).toFixed(1)}`;
    }).join("");
  return (
    path(
      "M-3.4 -15L-4.4 -20Q0 -25 4.4 -20L3.4 -15Z",
      BRASS.mid,
      ' stroke-width="1.8"',
    ) +
    dot(0, -19.6, 1.5, 1.5, INK) +
    dot(0, 0, 17.4, 17.4, INK) +
    dot(0, 0, 15.5, 15.5, BRASS.mid) +
    line("M-13.6 -5.4A14.6 14.6 0 0 1 4 -14", BRASS.lit, 1.8) +
    line(spokes(12.4, 14.4, 16), BRASS.deep, 1.2) +
    dot(0, 0, 11.6, 11.6, INK) +
    dot(0, 0, 10.6, 10.6, SKY) +
    flat("M-10.6 0A10.6 10.6 0 0 0 10.6 0Q0 5 -10.6 0Z", VIOLET.base, 0.9) +
    line("M-7.6 -5.6A6.6 6.6 0 1 1 -2 5.6", BRASS.mid, 1.8) +
    line("M-9 7L9 -7", BRASS.lit, 1.8) +
    lit(
      flat(starPath(6.4), "#ffffff") +
        dot(6, 4.4, 1.3, 1.3, STARLIGHT) +
        dot(-6.4, -1, 1.1, 1.1, STARLIGHT),
      STARLIGHT,
    )
  );
};
/** The dial on its brow, on a violet band tied behind. */
export const starDial = (k: Kit, dir: RedesignView) => {
  const at = ringEdges(BAND, dir),
    side = dir === "left",
    [x, y] = at(0.5)[side ? 1 : 4];
  return `<g data-hat="worn">${
    headBand(
      k,
      dir,
      BAND,
      VIOLET,
      (run) =>
        line(run(0.16), BRASS.mid, 1.8) + line(run(0.84), BRASS.mid, 1.8),
    ) +
    (dir === "up"
      ? group(
          dot(0, 0, 7, 7, INK) +
            dot(0, 0, 5.6, 5.6, BRASS.mid) +
            corpsStar(4.4, STARLIGHT, SKY),
          `translate(${x} ${y})`,
        )
      : group(
          dial(),
          side
            ? `translate(${(x + 1).toFixed(1)} ${(y - 9).toFixed(1)}) rotate(-8) scale(.62 1)`
            : `translate(${x} ${(y - 9).toFixed(1)})`,
        ))
  }</g>`;
};
