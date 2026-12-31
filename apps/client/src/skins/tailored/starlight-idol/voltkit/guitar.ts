import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { INK, PINK, STEEL } from "./cloth";

/** A bolt of lightning lying along the strings, its points at both ends. */
const BOLT = "M24 -11L10 3L11 6L-7 18L-4 8L-27 10.6L-3 -17L-1 -8Z";
/** Where the neck ends and the head begins. */
const NUT = 45;
/** Drawn with its pickups at (0, 0) and the neck running to the right. */
const electric = (k: Kit, whole: boolean) => {
  const neck =
    path(`M9 -2.8H${NUT}V2.8H9Z`, "#3a2430", ' stroke-width="1.8"') +
    line("M18 -2V2M23.4 -2V2M28.6 -2V2M33.4 -2V2M38 -2V2", STEEL, 0.8, 0.8) +
    path(
      `M${NUT - 0.4} -3.2L${NUT + 5} -6.4L${NUT + 15} -4L${NUT + 9} 0.4L${NUT + 11} 4L${NUT - 0.4} 3.2Z`,
      PINK.mid,
      ' stroke-width="1.8"',
    ) +
    [3, 7, 11]
      .map((x) => dot(NUT + x, -6.6 + x * 0.1, 1.3, 1.3, STEEL))
      .join("");
  // From behind the player hides the rest.
  if (!whole) return neck;
  const body = k.form(
    BOLT,
    k.linear(
      "bolt",
      [0, -16, 2, 15],
      [
        [0, PINK.lit],
        [0.36, PINK.mid],
        [1, PINK.deep],
      ],
    ),
    line(BOLT, "#fff4f8", 4.6) + line(BOLT, PINK.deep, 1.6, 0.8),
  );
  return (
    neck +
    body +
    // Two pickups, the bridge and a knob.
    path("M-2 -5H2V5H-2ZM5 -5H8.6V5H5Z", "#2a2030", ' stroke-width="1.2"') +
    path("M-13 -4.4H-9.6V4.4H-13Z", STEEL, ' stroke-width="1.2"') +
    dot(3, 9, 1.8, 1.8, INK) +
    dot(3, 8.8, 1.1, 1.1, "#ffe08a") +
    line(
      [-1.5, 0, 1.5].map((y) => `M-12 ${y}H${NUT}`).join(""),
      "#fffaf4",
      0.6,
      0.95,
    )
  );
};
interface Place {
  at: Pt;
  points: number;
  size: number;
  seen?: number;
}
/** Low before the belly, its neck up to the wearer's left. */
const PLACE: Record<RedesignView, Place> = {
  down: { at: [100, 147], points: -25, size: 1.12 },
  left: { at: [88, 148], points: 199, size: 1.06, seen: 0.74 },
  up: { at: [99, 148], points: 205, size: 1.12 },
};
export const guitar = (k: Kit, dir: RedesignView) => {
  const { at, points, size, seen = 1 } = PLACE[dir];
  return group(
    electric(k, dir !== "up"),
    `translate(${at.join(" ")}) rotate(${points}) scale(${(size * seen).toFixed(2)} ${size})`,
  );
};
const STRAP: Record<RedesignView, string> = {
  down: "M116 108Q100 122 76 142",
  left: "M94 108Q88 124 79 141",
  up: "M84 108Q108 122 129 144",
};
export const strap = (dir: RedesignView) =>
  line(STRAP[dir], INK, 6.4) +
  line(STRAP[dir], "#c8323a", 4.2) +
  `<path d="${STRAP[dir]}" fill="none" stroke="${STEEL}" stroke-width="1.6" stroke-dasharray=".1 4.4" stroke-linecap="round"/>`;
/** The same bolt, small, for the back of the jacket. */
export const boltPatch =
  flat("M4 -15L-11 3H-2L-5 16L11 -3H1.6Z", INK) +
  flat("M2.6 -11L-7.6 1.4H.6L-2 11L7.6 -1.4H-.4Z", PINK.mid) +
  line("M1 -8L-5 0", PINK.lit, 1.3);
