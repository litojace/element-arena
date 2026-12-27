import { dot, line, type Pt } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import { THREAD, VELVET } from "./cloth";

/**
 * A small constellation sewn on the velvet in one pale thread: plain round
 * stitches joined by a line, laid along the cloth it is on. Each champion has
 * a figure of its own, and none is a sign of the sky's.
 */
export interface Constellation {
  /** Its stitches round (0, 0), and how large each is. */
  dots: readonly (readonly [x: number, y: number, r: number])[];
  /** Which are joined, one run of thread each. */
  runs: readonly (readonly number[])[];
}
export const constellation = (
  on: Pick<Drape, "onto">,
  { dots, runs }: Constellation,
  [u, v]: readonly [u: number, v: number],
  size = 1,
) => {
  const at = on.onto(
    dots.map(([x, y]): Pt => [x * size, y * size]),
    u,
    v,
  );
  const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const thread = runs
    .map((run) => run.map((i, n) => `${n ? "L" : "M"}${p(at[i]!)}`).join(""))
    .join("");
  return (
    line(thread, VELVET.deep, 3.2, 0.55) +
    line(thread, THREAD, 1.3, 0.85) +
    at
      .map(
        ([x, y], i) =>
          dot(x, y, dots[i]![2] + 1.1, dots[i]![2] + 1.1, VELVET.deep, 0.7) +
          dot(x, y, dots[i]![2], dots[i]![2], THREAD),
      )
      .join("")
  );
};
