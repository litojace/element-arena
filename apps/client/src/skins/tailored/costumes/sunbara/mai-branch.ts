import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { RED } from "./cloth";

/**
 * One branch of yellow apricot, stitched on the robe: it grows from the hem.
 * Flat, as thread is; the living spray is on the head (headwear.ts).
 */
const THREAD = { wood: "#8a4a1e", petal: "#ffd84a", lit: "#fff3a0" };
interface Branch {
  /** From the hem on. */
  stems: readonly (readonly Pt[])[];
  blossoms: readonly (readonly [x: number, y: number, size: number])[];
  buds: readonly Pt[];
}
const BRANCH: Record<RedesignView, Branch> = {
  // Under the paws and between the sleeves it runs along the hem.
  down: {
    stems: [
      [
        [131, 173],
        [118, 167],
        [102, 167.6],
        [84, 164],
        [76, 158],
      ],
    ],
    blossoms: [
      [119, 166.4, 0.96],
      [100, 167.4, 1.1],
      [83, 163.4, 0.96],
    ],
    buds: [
      [109.6, 164.6],
      [91, 161.8],
      [75.6, 156.4],
    ],
  },
  left: {
    stems: [
      [
        [124, 173],
        [134, 164],
        [138, 152],
        [135, 140],
      ],
      [
        [136, 159],
        [144, 154],
        [147, 149],
      ],
    ],
    blossoms: [
      [131.6, 166, 1.06],
      [138, 153, 1.2],
      [134.4, 139.6, 0.92],
    ],
    buds: [
      [147, 148],
      [142, 163],
    ],
  },
  up: {
    stems: [
      [
        [128, 173],
        [119, 162],
        [103, 154],
        [87, 147],
        [79, 135],
      ],
      [
        [110, 157],
        [112, 146],
        [119, 139],
      ],
      [
        [94, 150.6],
        [83, 157],
        [75, 158],
      ],
    ],
    blossoms: [
      [121, 163.6, 1.12],
      [103, 153.6, 1.36],
      [85, 146, 1.16],
      [118, 140, 1],
    ],
    buds: [
      [78.6, 134],
      [74, 158.4],
      [111.6, 149],
      [92, 158],
    ],
  },
};
const PETAL =
  "M0 .6C-3.4 -1 -4.6 -4 -3 -6.4Q-1.6 -7.8 0 -6.8Q1.6 -7.8 3 -6.4C4.6 -4 3.4 -1 0 .6Z";
const blossom = ([x, y, size]: Branch["blossoms"][number], i: number) =>
  group(
    [0, 72, 144, 216, 288]
      .map((turn) =>
        group(
          path(
            PETAL,
            THREAD.petal,
            ` stroke="${RED.deep}" stroke-width="1.1"`,
          ) + line("M-1.4 -5.4Q0 -6.2 1.4 -5.4", THREAD.lit, 1),
          `rotate(${turn})`,
        ),
      )
      .join("") +
      dot(0, 0, 2, 2, "#e2521c") +
      dot(0, 0, 0.9, 0.9, THREAD.lit),
    `translate(${x} ${y}) rotate(${i * 26}) scale(${size})`,
  );
export const maiBranch = (dir: RedesignView) => {
  const { stems, blossoms, buds } = BRANCH[dir],
    wood = stems.map((stem) => smooth(stem, false)).join("");
  return (
    line(wood, RED.deep, 4.4, 0.85) +
    line(wood, "#e9ab42", 2.5) +
    buds
      .map(
        ([x, y]) =>
          dot(x, y, 2.6, 2.6, RED.deep, 0.9) +
          dot(x, y, 1.8, 1.8, THREAD.petal),
      )
      .join("") +
    blossoms.map(blossom).join("")
  );
};
