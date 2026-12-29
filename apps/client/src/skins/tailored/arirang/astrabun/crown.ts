import {
  dot,
  group,
  line,
  mirrored,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { CRIMSON, GOLD, INK } from "./cloth";

/**
 * A hwagwan, a dancer's small flower crown, between the ears; and from behind
 * the long ribbon a braid is tied with (daenggi).
 */
const bloom = (x: number, y: number, r: number, petal: string, deep: string) =>
  Array.from({ length: 5 }, (_, i) => {
    const a = (i * Math.PI * 2) / 5;
    return dot(
      +(x + Math.sin(a) * r * 0.62).toFixed(1),
      +(y - Math.cos(a) * r * 0.62).toFixed(1),
      r * 0.56,
      r * 0.56,
      petal,
    );
  }).join("") +
  dot(x, y, r * 0.44, r * 0.44, deep) +
  dot(x, y, r * 0.26, r * 0.26, "#fff0a6");
/** A bead that trembles on a wire. */
const bead = (x: number, y: number, tx: number, ty: number, color: string) =>
  line(`M${x} ${y}Q${x} ${ty + 3} ${tx} ${ty}`, GOLD.deep, 1.3) +
  dot(tx, ty, 2.9, 2.9, INK) +
  dot(tx, ty, 2, 2, color) +
  dot(tx - 0.6, ty - 0.7, 0.7, 0.6, "#ffffff");
/** Black silk over paper, its edge cut in clouds and gilt. */
const CAP =
  "M-17 2Q-20.4 -4 -17.6 -9Q-18 -15.4 -11.4 -15Q-9.4 -21 -4 -18.6Q0 -23 4 -18.6Q9.4 -21 11.4 -15Q18 -15.4 17.6 -9Q20.4 -4 17 2Q0 7.6 -17 2Z";
const crown = (k: Kit, blooms: boolean) =>
  bead(-10, -17, -14, -25, "#7fe0c0") +
  bead(0, -20, 0, -30, "#ff7f8e") +
  bead(10, -17, 14, -25, "#7fe0c0") +
  k.form(
    CAP,
    k.radial(
      "cap",
      [-6, -13, 24],
      [
        [0, "#6f5f86"],
        [0.5, "#33283f"],
        [1, "#181020"],
      ],
    ),
    line(CAP, GOLD.base, 5.4) +
      line(CAP, GOLD.lit, 2.6, 0.7) +
      line("M-18 -1.6Q0 4 18 -1.6", CRIMSON.base, 3.4) +
      line("M-18 -4Q0 1.6 18 -4", GOLD.base, 1.5),
  ) +
  (blooms
    ? bloom(-10.6, -7.4, 5, "#ffd0de", "#e2507f") +
      bloom(10.6, -7.4, 5, "#ffd0de", "#e2507f") +
      bloom(0, -8.4, 6.6, "#ff7fa6", "#b9285f")
    : "");
const AT: Record<RedesignView, readonly [Pt, number, number]> = {
  // Clear of the crescent on its brow.
  down: [[100, 50.4], 0, 1],
  left: [[104, 50.6], 4, 0.84],
  up: [[100, 53], 0, 1],
};
/** Its two ends, a little apart, tipped with gold leaf. */
const END = "M100 55Q92 70 89.6 100L94 105.4L99 100.6Q99.6 78 104 57Z";
const end = (k: Kit, name: string) =>
  k.form(
    END,
    clothFill(k, name, CRIMSON, [88, 66, 102, 86]),
    line("M99 62Q95 78 94.4 101", CRIMSON.deep, 1, 0.6) +
      line("M88 95.6L94.2 101.4L100 96", GOLD.base, 1.3) +
      path(
        "M94.8 84L97 87.6L94.6 91.2L92.4 87.6Z",
        GOLD.base,
        ' stroke="none"',
      ),
  );
const ribbon = (k: Kit) => mirrored(end(k, "endR")) + end(k, "endL");
export const headwear = (dir: RedesignView) => (k: Kit) => {
  const [at, lean, wide] = AT[dir];
  return (
    (dir === "up" ? ribbon(k) : "") +
    group(
      crown(k, dir !== "up"),
      `translate(${at.join(" ")}) rotate(${lean}) scale(${wide} 1)`,
    )
  );
};
