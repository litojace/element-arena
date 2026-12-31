import {
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { neckKerchief } from "../../alma-mexicana/props/paliacate";
import { clothFill, type Fabric } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";
import { BLUE, CREAM, INK, RIBBON } from "./cloth";

/**
 * A kite's tail worn as a scarf: tied at the neck, its long end hanging with
 * a paper bow at each turn.
 */
const HANGS: Record<RedesignView, readonly Pt[]> = {
  down: [
    [108, 124],
    [119, 131],
    [120, 142],
    [116, 153],
  ],
  left: [
    [87, 124],
    [82, 133],
    [86, 144],
    [81, 156],
  ],
  up: [
    [100, 122],
    [94, 132],
    [98, 144],
    [92, 157],
  ],
};
/** A slip of paper pinched in the middle. */
const paperBow = (
  k: Kit,
  name: string,
  [x, y]: Pt,
  turn: number,
  cloth: Fabric,
) =>
  group(
    k.form(
      "M0 -1.4L-7.6 -4.8Q-6.4 0 -7.6 4.8L0 1.4L7.6 4.8Q6.4 0 7.6 -4.8Z",
      clothFill(k, name, cloth, [-9, -5, 9, 5]),
      line(
        "M-7.4 -2.6L-2 -.4M-7.4 2.6L-2 .6M7.4 -2.6L2 -.4M7.4 2.6L2 .6",
        cloth.deep,
        0.9,
        0.7,
      ),
      { extra: ' stroke-width="1.8"' },
    ) + line("M0 -2.2V2.2", INK, 3),
    `translate(${x} ${y}) rotate(${turn})`,
  );
export const kiteTail = (k: Kit, dir: RedesignView) => {
  const run = HANGS[dir],
    d = smooth(run, false),
    [, one, two] = run;
  return (
    line(d, INK, 7.6) +
    line(d, RIBBON.base, 4.4) +
    fold(k, "tail", run, 3, RIBBON, { depth: 0.8, crease: 1 }) +
    paperBow(k, "bowa", one, 14, CREAM) +
    paperBow(k, "bowb", two, -16, BLUE) +
    neckKerchief(k, dir, RIBBON, RIBBON.light)
  );
};
