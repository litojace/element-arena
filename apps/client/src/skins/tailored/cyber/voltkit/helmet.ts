import { group, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { CREAM, GOLD } from "./cloth";

const TIN: Helmet = {
  head: "voltkit",
  paint: GOLD,
  brow: 64,
  nape: 90,
  top: 42,
  pods: CREAM,
  seams: [
    [-0.4, 0.4],
    [-0.3, 0.34],
  ],
};
/** Its aerial is a bolt of bent chrome, on a cream foot. */
const bolt = (x: number, wide: number) =>
  group(
    path("M3 2L-9 -14H-1.6L-5 -31L11.4 -10H4.4L8.6 2Z", CREAM.light) +
      path("M-7.4 2Q-6.4 -4.4 0 -4.4Q6.4 -4.4 7.4 2Q0 4.4 -7.4 2Z", CREAM.base),
    `translate(${x} 45) scale(${wide} 1)`,
  );
export const courierHelmet = (k: Kit, dir: RedesignView) =>
  bolt(dir === "left" ? 103 : 100, dir === "up" ? -1 : 1) + helmet(k, dir, TIN);
