import { browPlace, edgeOn, roundShape } from "../../props/edge-on";
import { dot, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { browBand } from "../brow-band";
import { BLACK, GOLD, INK, JADE } from "./cloth";

/** A black silk band round the brow, a smooth piece of jade set on it. */
const AT: Pt = [100, 69.6];
/** An oval of jade in its gold setting, round 0,0 or where it lies in front. */
const jade = ([x, y]: Pt) => {
  const oval = (r: number, color: string) => dot(x, y, 8 + r, 6 + r, color);
  return (
    oval(2.2, INK) +
    oval(1, GOLD) +
    oval(-0.6, JADE.deep) +
    dot(x - 0.4, y - 0.6, 6.4, 4.6, JADE.base) +
    line(
      `M${x - 4} ${y - 2}Q${x - 1} ${y - 4} ${x + 2.4} ${y - 2.8}`,
      JADE.lit,
      1.5,
    )
  );
};
export const headband = (dir: RedesignView) => (k: Kit) => {
  const band = browBand(k, dir, { cloth: BLACK, ink: INK, wide: 6.6 });
  if (dir === "up") return band;
  return (
    band +
    (dir === "left"
      ? edgeOn(browPlace("auralynx", 70, 0.4), {
          shape: roundShape(7.4),
          wall: "#a8761c",
          face: jade([0, 0]),
          deep: 2.2,
          wide: 0.46,
        })
      : jade(AT))
  );
};
