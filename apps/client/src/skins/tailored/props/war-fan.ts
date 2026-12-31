import { dot, group, line, type Pt } from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * A commander's folding fan (gunsen), closed: black iron guards over gilt and
 * red leaves that spread a little at the end, and a cord with a tassel at its
 * rivet. From the rivet at `foot` to its end at `tip`.
 */
const IRON = { lit: "#8a8fb0", base: "#2a2b40", ink: "#06050f" },
  LEAF = { gold: "#f6cf5e", lit: "#fff1b4", red: "#df3f2c", deep: "#8a1a1e" };
const n = (v: number) => +v.toFixed(1);
export const warFan = (k: Kit, [x, y]: Pt, tip: Pt) => {
  const long = Math.hypot(tip[0] - x, tip[1] - y),
    turn = (Math.atan2(tip[1] - y, tip[0] - x) * 180) / Math.PI,
    leavesFrom = n(long * 0.42),
    end = n(long),
    half = 8.6;
  // Folded paper seen on its edge: teeth along the end.
  const teeth = [-1, -0.6, -0.2, 0.2, 0.6, 1]
    .map((u, i) => `L${n(end + (i % 2 ? 2.6 : 0))} ${n(u * half)}`)
    .join("");
  const pleats = [-0.6, -0.2, 0.2, 0.6]
    .map(
      (u, i) =>
        `M${leavesFrom} ${n(u * 4)}L${n(end + (i % 2 ? 0 : 2.2))} ${n(u * half)}`,
    )
    .join("");
  const guard = (way: 1 | -1) =>
    k.form(
      `M-3 ${n(way * 0.6)}L${n(end - 3)} ${n(way * (half - 2.4))}L${n(end - 2)} ${n(way * (half + 0.8))}L-3 ${n(way * 4.2)}Z`,
      IRON.base,
      line(
        `M1 ${n(way * 2.6)}L${n(end - 5)} ${n(way * (half - 1))}`,
        IRON.lit,
        1,
        0.8,
      ),
    );
  return group(
    // The cord hangs from the rivet, whatever way the fan points.
    `<g transform="rotate(${n(-turn)})">${line("M0 0Q-4 5 -2 10", IRON.ink, 3)}${line("M0 0Q-4 5 -2 10", LEAF.red, 1.6)}${line("M-2 10l-2.4 7M-2 10v7.6M-2 10l2.4 7", IRON.ink, 3.4)}${line("M-2 10l-2.4 7M-2 10v7.6M-2 10l2.4 7", LEAF.red, 1.8)}</g>` +
      k.form(
        `M${leavesFrom} -4.4${teeth}L${leavesFrom} 4.4Z`,
        k.linear(
          "leaves",
          [0, -half, 0, half],
          [
            [0, LEAF.lit],
            [0.5, LEAF.gold],
            [1, "#c98a24"],
          ],
        ),
        line(`M${n(end - 6)} -9V9`, LEAF.red, 5) + line(pleats, LEAF.deep, 1),
      ) +
      guard(-1) +
      guard(1) +
      dot(0, 0, 3, 3, IRON.ink) +
      dot(0, 0, 1.8, 1.8, LEAF.gold),
    `translate(${n(x)} ${n(y)}) rotate(${n(turn)})`,
  );
};
