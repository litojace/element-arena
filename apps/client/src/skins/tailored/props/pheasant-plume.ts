import {
  alongSpine,
  bars,
  dot,
  line,
  oval,
  path,
  ribbon,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * A lông trĩ: the long tail feather of a pheasant on a general's helmet, black
 * bars across cream, thinning to its tip. It springs from a gold socket and a
 * tuft of dyed down.
 */
const CREAM = "#f6e3b4",
  BAR = "#2b1a12",
  EDGE = "#8a4a22",
  DOWN = ["#5b3fa8", "#8f6be0", "#3f8fd0"] as const;

export function pheasantPlume(k: Kit, name: string, run: readonly Pt[]) {
  const last = run.length - 1;
  const spine = run.map(
    ([x, y], i) => [x, y, 3.5 * (1 - (i / last) ** 1.6 * 0.8)] as const,
  );
  const [root, next] = run;
  const lean = Math.atan2(next[1] - root[1], next[0] - root[0]);
  const lock = (turn: number, long: number, color: string) => {
    const a = lean + turn,
      tip: Pt = [root[0] + Math.cos(a) * long, root[1] + Math.sin(a) * long],
      out = 3.4,
      mid: Pt = [(root[0] + tip[0]) / 2, (root[1] + tip[1]) / 2],
      [nx, ny] = [-Math.sin(a) * out, Math.cos(a) * out];
    const p = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    return path(
      `M${p(...root)}Q${p(mid[0] + nx, mid[1] + ny)} ${p(...tip)}Q${p(mid[0] - nx, mid[1] - ny)} ${p(...root)}Z`,
      color,
      ' stroke-width="1.3"',
    );
  };
  return (
    k.form(
      ribbon(spine),
      CREAM,
      line(bars(alongSpine(spine, 15, [0.16, 0.97]), 0.9), BAR, 2.5) +
        line(
          `M${alongSpine(spine, 9)
            .map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`)
            .join("L")}`,
          EDGE,
          1,
          0.9,
        ),
    ) +
    lock(0.62, 13, DOWN[2]) +
    lock(-0.62, 13, DOWN[0]) +
    lock(0, 16, DOWN[1]) +
    oval(root[0], root[1], 3.6, 3.2, "#e8b23c", ' stroke-width="1.4"') +
    dot(root[0] - 1, root[1] - 1, 1.2, 0.9, "#fff0b0")
  );
}
