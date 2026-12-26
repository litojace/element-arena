import { dot, line, smooth, type Pt } from "../../../champion-redesign/kit";
import type { Fabric } from "../fabric";

/**
 * The strap that ties a thing onto a back, seen from behind: over the thing,
 * with a stud at each end on the cloth beside it. What is carried on a back is
 * never just laid there.
 */
export const tiedOn = (
  thing: string,
  run: readonly [Pt, Pt, Pt],
  { cloth, ink }: { cloth: Fabric; ink: string },
) => {
  const d = smooth(run, false);
  return `<g data-strap="${thing}" data-loop="1">${
    line(d, ink, 5.6) +
    line(d, cloth.base, 3.6) +
    line(d, cloth.light, 0.9, 0.7) +
    [run[0], run[2]]
      .map(([x, y]) => dot(x, y, 2, 2, ink) + dot(x, y, 1.2, 1.2, "#f3c15a"))
      .join("")
  }</g>`;
};
