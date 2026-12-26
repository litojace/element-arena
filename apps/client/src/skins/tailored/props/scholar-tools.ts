import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";
import { LONG_LIFE } from "./long-life";

/**
 * What a village scholar (ông đồ) writes New Year wishes with: a big brush
 * with a bamboo handle, and red paper on two rods with one round word on it.
 */
const INK = "#1c1526",
  RED = { lit: "#ff6a4c", base: "#dc2a2a", deep: "#8f1220" },
  GOLD = "#ffd05a",
  WOOD = "#7a4420";

/** The brush, from the end of its handle to the tip of its hair. */
export function writingBrush(k: Kit, foot: Pt, tip: Pt) {
  const long = Math.hypot(tip[0] - foot[0], tip[1] - foot[1]),
    turn = (Math.atan2(tip[1] - foot[1], tip[0] - foot[0]) * 180) / Math.PI,
    neck = long - 21;
  const nodes = [0.3, 0.62]
    .map((t) => line(`M${(neck * t).toFixed(1)} -2.4V2.4`, "#8a5a22", 1.3))
    .join("");
  return group(
    // The loop it is hung up by.
    line("M0 0Q-5.4 -3.4 -6.8 .8Q-6 4 0 0", "#c4242a", 1.6) +
      path(
        `M0 -2.6H${neck.toFixed(1)}V2.6H0Q-1.8 0 0 -2.6Z`,
        k.linear(
          "handle",
          [0, -3, 0, 3],
          [
            [0, "#ffe9ac"],
            [0.5, "#dba94f"],
            [1, "#96632a"],
          ],
        ),
        ' stroke-width="1.6"',
      ) +
      nodes +
      // Its hair, full at the root, wet with ink to the point.
      path(
        `M${neck.toFixed(1)} -4.4Q${(neck + 9).toFixed(1)} -8 ${long.toFixed(1)} 0Q${(neck + 9).toFixed(1)} 8 ${neck.toFixed(1)} 4.4Z`,
        k.linear(
          "hair",
          [neck, 0, long, 0],
          [
            [0, "#fff6e2"],
            [0.34, "#d9cbb4"],
            [0.52, "#3a3046"],
            [1, "#15101f"],
          ],
        ),
        ' stroke-width="1.6"',
      ) +
      line(
        `M${(neck + 10).toFixed(1)} -2.6Q${(neck + 14).toFixed(1)} -2.4 ${(long - 4).toFixed(1)} -.8`,
        "#a99fc0",
        1.1,
        0.8,
      ) +
      path(
        `M${(neck - 3.4).toFixed(1)} -4H${(neck + 1).toFixed(1)}V4H${(neck - 3.4).toFixed(1)}Z`,
        "#5a2f63",
        ' stroke-width="1.4"',
      ),
    `translate(${foot.join(" ")}) rotate(${turn.toFixed(1)})`,
  );
}

export interface HangingWord {
  /** The middle of its upper rod. */
  from: Pt;
  tall: number;
  /** How much of its width is seen. */
  seen?: number;
  /** Its blank side, the ink only showing through. */
  back?: boolean;
  small: boolean;
}
/**
 * The word, its middle at 0: long life in the round, the one that is the same
 * from either side, since a view may be another one mirrored.
 */
const word = ({ tall, back, small }: Omit<HangingWord, "from">) => {
  const ink = back ? RED.deep : INK,
    faint = back ? 0.5 : 1;
  return group(
    line(LONG_LIFE, ink, small ? 1.9 : 1.5, faint) +
      `<circle r="8.6" fill="none" stroke="${ink}" stroke-width="1.3" opacity="${faint}"/>`,
    `translate(0 ${tall / 2}) scale(.86)`,
  );
};
export function hangingWord(
  k: Kit,
  { from, tall, seen = 1, back, small }: HangingWord,
) {
  const half = 12;
  const rod = (y: number) =>
    line(`M${-half - 2.6} ${y}H${half + 2.6}`, INK, 5) +
    line(`M${-half - 2.6} ${y}H${half + 2.6}`, WOOD, 2.8) +
    dot(-half - 2.8, y, 2.6, 2.6, INK) +
    dot(half + 2.8, y, 2.6, 2.6, INK) +
    dot(-half - 2.8, y, 1.5, 1.5, GOLD) +
    dot(half + 2.8, y, 1.5, 1.5, GOLD);
  const paper = `M${-half} 0H${half}Q${half - 0.8} ${tall / 2} ${half} ${tall}H${-half}Q${-half + 0.8} ${tall / 2} ${-half} 0Z`;
  return group(
    line("M-9 0L0 -8L9 0", INK, 1.6) +
      k.form(
        paper,
        k.linear(
          "paper",
          [-half, 0, half, tall],
          [
            [0, RED.lit],
            [0.36, RED.base],
            [1, RED.deep],
          ],
        ),
        line(
          `M${-half + 2.6} 4.4H${half - 2.6}V${tall - 4.4}H${-half + 2.6}Z`,
          GOLD,
          1,
          0.9,
        ) + word({ tall, back, small }),
      ) +
      rod(0) +
      rod(tall),
    `translate(${from.join(" ")}) scale(${seen} 1)`,
  );
}
