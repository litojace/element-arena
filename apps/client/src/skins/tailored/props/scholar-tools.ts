import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * What a village scholar (ông đồ) writes New Year wishes with: a big brush
 * with a bamboo handle, and red paper on two rods with one word on it.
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
    line("M0 0Q-7 -4 -9 1Q-8 5 0 0", "#c4242a", 1.6) +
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

/** "Tâm" (heart), the word asked for most, in four sweeps of the brush. */
const TAM =
  "M-7.4 -5Q-3 -7.6 1.6 -6M-3.4 -6Q-5.6 0 -4 3.4Q-3 5 -1.6 3.4M3 0Q-.4 -1.4 -.8 1.8Q0 4.4 2.8 1.6L3.2 .2Q2.8 3.6 4.4 3.4M.2 -2.8L1.8 -5L3.6 -2.8M5 3.4L5.4 .6Q6.6 -.6 6.8 3M6.8 1.2Q8.2 -.8 8.4 3Q8.6 -1 10 1Q10 3.6 11.6 2.8";

export interface HangingWord {
  /** The middle of its upper rod. */
  from: Pt;
  tall: number;
  /** How much of its width is seen. */
  seen?: number;
  /** Its blank side, the ink only showing through. */
  back?: boolean;
  /** False: the paper alone, its word drawn apart (wordOn). */
  written?: boolean;
  small: boolean;
}
/** The word and the red seal's square, within the paper, its middle at 0. */
const word = ({ tall, back, small }: Omit<HangingWord, "from">) =>
  `<g data-word="1">${group(
    back
      ? group(line(TAM, RED.deep, 2.2, 0.5), "translate(3 0) scale(-1 1)")
      : line(TAM, INK, small ? 2.8 : 2.2),
    `translate(-1.4 ${tall * 0.46}) scale(.9 1.1)`,
  )}${small || back ? "" : flat(`M5 ${tall - 9.6}h3.6v3.6h-3.6Z`, GOLD)}</g>`;
/**
 * The word alone, for a paper hung with `written: false`: a mirrored view
 * draws it `turned`, so that it still reads.
 */
export const wordOn = (paper: HangingWord, turned = false) =>
  group(
    word(paper),
    `translate(${paper.from.join(" ")}) scale(${(turned ? -1 : 1) * (paper.seen ?? 1)} 1)`,
  );
export function hangingWord(
  k: Kit,
  { from, tall, seen = 1, back, small, written = true }: HangingWord,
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
        ) + (written || back ? word({ tall, back, small }) : ""),
      ) +
      rod(0) +
      rod(tall),
    `translate(${from.join(" ")}) scale(${seen} 1)`,
  );
}
