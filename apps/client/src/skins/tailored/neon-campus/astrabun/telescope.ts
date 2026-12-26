import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { stood } from "../../alma-mexicana/held";
import { MALLET } from "../../stars-stripes/props/mallet-paw";
import type { Kit } from "../../types";
import { BRASS, INK, LEATHER } from "./cloth";
import { softLight } from "../props/soft-light";

/** One tube of it, `half` wide, from `from` up to `to`, a light down it. */
const tube = (from: number, to: number, half: number, color: string) => {
  const d = `M0 ${-from}V${-to}`;
  return (
    line(d, INK, half * 2 + 3.6) +
    line(d, color, half * 2) +
    line(`M${-half * 0.45} ${-from - 2}V${-to + 2}`, "#ffffff", half * 0.4, 0.4)
  );
};
/** A ring of brass where one tube slides into the next. */
const ring = (at: number, half: number) => {
  const d = `M${-half} ${-at}Q0 ${-at + 2.4} ${half} ${-at}`;
  return (
    line(d, INK, 7.6) +
    line(d, BRASS.mid, 4.6) +
    line(`M${-half * 0.7} ${-at + 0.2}H${-half * 0.1}`, BRASS.lit, 1.7)
  );
};
/** A brass telescope of three tubes, the eyepiece at its foot. */
export const telescope = (dir: RedesignView, k: Kit) =>
  stood(
    MALLET[dir],
    (long) =>
      tube(0, 34, 3.8, BRASS.mid) +
      ring(1, 4.6) +
      tube(32, 60, 5.8, BRASS.mid) +
      ring(33, 6.6) +
      tube(60, long - 10, 8.4, LEATHER) +
      ring(61, 9.2) +
      ring(long - 1, 10) +
      // The glass, starlight in it, seen a little from the side.
      softLight(k, [0, -long - 1.6, 18], "#d6f4ff") +
      `<ellipse cx="0" cy="${-long - 1.6}" rx="8.4" ry="2.8" fill="#bfeaff" stroke="${INK}" stroke-width="1.8"/>` +
      line(
        `M-4.6 ${-long - 2.2}Q-1 ${-long - 3.6} 2 ${-long - 3.4}`,
        "#ffffff",
        1.4,
      ),
  );
