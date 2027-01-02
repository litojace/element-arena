import { edgeOn, roundShape } from "../../props/edge-on";
import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { bothSides, gilded, GILT as METAL } from "../../props/war-helmet";
import { GILT, INK, JADE, RED } from "./cloth";

/**
 * The toy's gold helmet, low over the brow between its ears, a peak in front
 * and a red plume on top; the ears come up through it.
 */
interface Helmet {
  dome: string;
  foot: string;
  top: Pt;
  jewel?: Pt;
}
const HELMET: Record<RedesignView, Helmet> = {
  down: {
    dome: "M57 82Q55 58 76 50.6Q88 46 100 46Q112 46 124 50.6Q145 58 143 82Q127 71 112 72L100 78L88 72Q73 71 57 82Z",
    foot: "M57 82Q73 71 88 72L100 78L112 72Q127 71 143 82",
    top: [100, 47],
    jewel: [100, 67],
  },
  left: {
    dome: "M58 78Q60 58 80 50.6Q92 46.4 106 47.4Q128 50 138.6 66Q144 76 143.6 94Q132 82 116 78Q100 72 88 72L72 76Z",
    foot: "M58 78L72 76L88 72Q100 72 116 78Q132 82 143.6 94",
    top: [101, 47.6],
  },
  up: {
    dome: "M57 80Q55 58 76 50.6Q88 46 100 46Q112 46 124 50.6Q145 58 143 80Q146 96 138 104Q120 98 100 98Q80 98 62 104Q54 96 57 80Z",
    foot: "M62 104Q80 98 100 98Q120 98 138 104",
    top: [100, 47],
  },
};
/** Horsehair, bound in gold, falling to both sides. */
const plume = (k: Kit, [x, y]: Pt) =>
  group(
    k.form(
      "M-1.6 -9Q-13 -13 -11 -25Q-6 -20 -4 -21Q-5 -30 1 -35Q3 -28 5 -27Q8 -29 9.4 -33Q14.4 -22 7 -14Q4 -10 1.6 -9Z",
      k.linear(
        "plume",
        [-10, -30, 10, -8],
        [
          [0, "#ff7d62"],
          [0.5, RED.base],
          [1, RED.deep],
        ],
      ),
      line(
        "M-1 -11Q-7 -14 -8.4 -20M0 -11Q-1 -22 1 -30M1.6 -11Q6 -17 8.6 -26",
        RED.deep,
        1.2,
        0.8,
      ) + line("M-2.4 -14Q-3.4 -20 -1.6 -26", "#ffb79c", 1.2, 0.8),
    ) +
      path(
        "M-5.6 1.4Q-5 -4.6 -2.6 -5.6L-2.8 -9.6Q0 -11 2.8 -9.6L2.6 -5.6Q5 -4.6 5.6 1.4Q0 3.4 -5.6 1.4Z",
        METAL.base,
        ` stroke="${INK}" stroke-width="1.7"`,
      ) +
      line("M-3 -0.4Q-2.6 -3 -1 -4.4", METAL.lit, 1.3),
    `translate(${x} ${y})`,
  );
/** A cloud beaten into the gold on each side of the brow. */
const cloud =
  "M108 58Q117 53 123 58Q126 63 120.4 64.6Q115.6 64 117.4 60.4M123 63Q131 61 135 68";
export const helmet = (dir: RedesignView) => (k: Kit) => {
  const { dome, foot, top, jewel } = HELMET[dir];
  return (
    k.form(
      dome,
      k.linear(
        "dome",
        [60, 48, 140, 92],
        [
          [0, GILT.light],
          [0.35, GILT.base],
          [0.72, "#d8952a"],
          [1, GILT.deep],
        ],
      ),
      (dir === "left"
        ? line(
            "M101 47Q96 58 92 70M101 47Q118 58 122 78",
            GILT.deep,
            1.6,
            0.8,
          ) +
          line(
            "M104 60Q112 58 114 64Q112 69 107.6 66.4M126 68Q134 72 136 80",
            GILT.deep,
            1.8,
          )
        : dir === "up"
          ? line(
              "M100 46V98M100 46Q76 56 72 100M100 46Q124 56 128 100",
              GILT.deep,
              1.6,
              0.8,
            ) + flat("M50 92H150V106H50Z", GILT.deep, 0.3)
          : line("M100 46V66", GILT.deep, 1.6, 0.8) +
            bothSides(() => line(cloud, GILT.deep, 1.8))) +
        line("M72 57Q84 50 96 49.6", "#ffffff", 2.2, 0.75),
    ) +
    line(foot, INK, 7.6) +
    gilded(foot, 3.4) +
    (jewel
      ? dot(...jewel, 5.4, 5.8, INK) +
        dot(...jewel, 4.2, 4.6, JADE.base) +
        dot(jewel[0] - 1.2, jewel[1] - 1.6, 1.5, 1.4, "#ffffff", 0.9)
      : dir === "left"
        ? edgeOn(
            { at: [60.4, 68], turn: 18 },
            {
              shape: roundShape(5),
              wall: GILT.deep,
              face:
                dot(0, 0, 5.4, 5.8, INK) +
                dot(0, 0, 4.2, 4.6, JADE.base) +
                dot(-1.2, -1.6, 1.5, 1.4, "#ffffff", 0.9),
              deep: 1.8,
              wide: 0.52,
            },
          )
        : "") +
    plume(k, top)
  );
};
