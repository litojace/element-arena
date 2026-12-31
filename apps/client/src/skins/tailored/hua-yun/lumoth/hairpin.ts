import { dot, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { plumBlossom } from "../props/plum-blossom";
import { BLOSSOM, GOLD, INK, ROSE } from "./cloth";

/** Two silk plum blossoms over the left temple, a string of beads under them. */
const AT: Record<RedesignView, readonly [x: number, y: number, way: 1 | -1]> = {
  down: [135, 62, 1],
  left: [113, 61, 1],
  up: [65, 62, -1],
};
const beads =
  line("M5 6V21", INK, 1.6) +
  [11, 16, 21.6]
    .map(
      (y, i) =>
        dot(5, y, i === 2 ? 3 : 2.5, i === 2 ? 3.4 : 2.5, INK) +
        dot(
          5,
          y,
          i === 2 ? 2 : 1.6,
          i === 2 ? 2.4 : 1.6,
          i === 2 ? "#e2433a" : GOLD,
        ),
    )
    .join("");
const outlined = (r: number, colors: typeof ROSE) =>
  plumBlossom(r + 1.6, { petal: INK, edge: INK }) + plumBlossom(r, colors);
export const hairpin = (dir: RedesignView) => (_: Kit) => {
  const [x, y, way] = AT[dir];
  return group(
    beads +
      group(outlined(6.4, BLOSSOM), "translate(-10 3)") +
      outlined(9, ROSE),
    `translate(${x} ${y}) scale(${way * 0.88} 0.88)`,
  );
};
