import { dot, flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { stood, type Stick } from "../../alma-mexicana/held";
import type { Kit } from "../../types";
import { BRASS, INK } from "./cloth";
import { softLight } from "../props/soft-light";

const R = 12;
/** A magnifying glass on a turned handle, upright from (0, 0). */
const glass = (k: Kit, long: number) => {
  const neck = -long + R;
  return (
    softLight(k, [0, -long, 23], "#d4f8ff") +
    line(`M0 0V${neck + 8}`, INK, 8) +
    line(`M0 0V${neck + 8}`, "#8a4a2c", 5) +
    line(`M-1.4 -1V${neck + 9}`, "#e0a070", 1.3) +
    line(`M0 ${neck + 9}V${neck}`, INK, 6) +
    line(`M0 ${neck + 9}V${neck}`, BRASS.mid, 3.2) +
    dot(0, -long, R + 1.6, R + 1.6, INK) +
    dot(0, -long, R, R, BRASS.mid) +
    dot(0, -long, R - 2.6, R - 2.6, INK) +
    dot(0, -long, R - 3.8, R - 3.8, "#cfeefa") +
    flat(
      `M-6 ${-long - 1}Q-4.6 ${-long - 6.6} 1 ${-long - 7}Q-2.6 ${-long - 3.6} -6 ${-long - 1}Z`,
      "#ffffff",
    ) +
    line(
      `M1 ${-long + 5.4}Q4.6 ${-long + 4} 5.6 ${-long + 0.6}`,
      "#ffffff",
      1.4,
      0.8,
    ) +
    line(
      `M${-R + 1.8} ${-long - 3}Q${-R + 4.4} ${-long - 8.4} -3 ${-long - R + 1.6}`,
      BRASS.lit,
      1.5,
    )
  );
};
/** Through the curl of the arm that never casts. */
const HELD: Record<RedesignView, Stick> = {
  down: { foot: [54, 143], top: [30, 111] },
  left: { foot: [67, 146], top: [36, 119] },
  up: { foot: [146, 143], top: [170, 111] },
};
export const magnifier = (dir: RedesignView) => (k: Kit) =>
  heldUp(
    slungProp(
      "magnifier",
      stood(HELD[dir], (long) => glass(k, long)),
    ),
  );
