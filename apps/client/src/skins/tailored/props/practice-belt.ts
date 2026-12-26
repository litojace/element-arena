import { line, path, smooth, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../fabric";
import { fold, stitches } from "../folds";
import type { Kit } from "../types";

/**
 * A martial art's belt: folded cotton sewn through along its length, twice round the waist
 * and tied flat in front, right over left and left over right, so that both
 * ends leave the knot level and hang the same length.
 */
export interface PracticeBelt {
  cloth: Fabric;
  ink: string;
  /** What is worked on an end, with the y of its foot. */
  worked?: (foot: Pt, half: number) => string;
}
const ROUND: Record<RedesignView, string> = {
  down: "M70.6 143.4Q100 150.4 129.4 143.4L129.8 150.2Q100 157.4 70.2 150.2Z",
  left: "M73.4 143.6Q100 150.4 128.4 143.2L128.8 150Q100 157.4 72.8 150.4Z",
  up: "M70.6 143.4Q100 150.4 129.4 143.4L129.8 150.2Q100 157.4 70.2 150.2Z",
};
const ROWS: Record<RedesignView, readonly string[]> = {
  down: ["M70.6 145.6Q100 152.6 129.4 145.6", "M70.4 148Q100 155 129.6 148"],
  left: ["M73.2 145.8Q100 152.6 128.6 145.4", "M73 148.2Q100 155 128.8 147.8"],
  up: ["M70.6 145.6Q100 152.6 129.4 145.6", "M70.4 148Q100 155 129.6 148"],
};
/** One end of it: flat, square cut, hanging straight from the knot. */
const end = (
  k: Kit,
  name: string,
  run: readonly Pt[],
  { cloth, worked }: PracticeBelt,
) => {
  const half = 3,
    [[ax, ay]] = run,
    [bx, by] = run[run.length - 1];
  const out = smooth(
      run.map(([x, y]): Pt => [x - half, y]),
      false,
    ),
    back = smooth(
      [...run].reverse().map(([x, y]): Pt => [x + half, y]),
      false,
    ).replace("M", "L");
  return k.form(
    `${out}${back}Z`,
    clothFill(k, name, cloth, [ax - half, ay, bx + half, by]),
    fold(k, `${name}f`, run, 3, cloth, { depth: 0.45, crease: 0 }) +
      stitches(smooth(run, false), cloth.deep, 0.6, 1.6) +
      line(`M${bx - half} ${by - 1.9}H${bx + half}`, cloth.deep, 0.9, 0.8) +
      (worked?.([bx, by], half) ?? ""),
  );
};
const knot = (k: Kit, [x, y]: Pt, size: number, cloth: Fabric) =>
  `<g transform="translate(${x} ${y}) scale(${size})">` +
  // The turn that goes under, then the one over it, drawn tight.
  path(
    "M-7.4 -3.4Q-3 -5.4 2 -4.2L7 0.6Q5.4 4.6 1.4 4.8L-6.6 1.6Q-8.6 -1 -7.4 -3.4Z",
    clothFill(k, "under", cloth, [-7, -5, 7, 5]),
    ' stroke-width="1.7"',
  ) +
  path(
    "M6.8 -4Q2.4 -5.4 -1.4 -3L-6 2.4Q-4.6 5.6 -0.6 5.2L6.4 1.4Q8.6 -1.4 6.8 -4Z",
    clothFill(k, "over", cloth, [-6, -5, 7, 5]),
    ' stroke-width="1.7"',
  ) +
  line("M5 -2.4Q1 -2.8 -3 2.6", cloth.deep, 0.8, 0.75) +
  "</g>";

const TIED: Record<"down" | "left", { at: Pt; size: number; ends: Pt[][] }> = {
  down: {
    at: [100, 150.4],
    size: 1,
    ends: [
      [
        [97, 152],
        [94.4, 160],
        [92.4, 167],
      ],
      [
        [103, 152],
        [106, 160],
        [108, 167],
      ],
    ],
  },
  left: {
    at: [80.6, 149.6],
    size: 0.86,
    ends: [
      [
        [78.4, 151],
        [75.4, 159],
        [73.4, 165.6],
      ],
      [
        [82.4, 151],
        [83, 160],
        [83.6, 167],
      ],
    ],
  },
};
export const practiceBelt = (k: Kit, dir: RedesignView, belt: PracticeBelt) => {
  const { cloth, ink } = belt;
  const round = k.form(
    ROUND[dir],
    clothFill(k, "belt", cloth, [71, 144, 129, 150]),
    ROWS[dir].map((d) => stitches(d, cloth.deep, 0.6, 1.6)).join(""),
  );
  // Its shade on the jacket below it.
  const shade = line(
    ROUND[dir].replace(/^.*L\S+ \S+?Q/, "M129.6 151.6Q").replace("Z", ""),
    ink,
    2.4,
    0.22,
  );
  if (dir === "up") return shade + round;
  const { at, size, ends } = TIED[dir];
  return (
    shade +
    round +
    ends.map((run, i) => end(k, `end${i}`, run, belt)).join("") +
    knot(k, at, size, cloth)
  );
};
