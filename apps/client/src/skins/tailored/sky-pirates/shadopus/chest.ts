import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import { lit } from "../../glow";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, JEWEL, KRAKEN, WOOD } from "./cloth";

const coin = (x: number, y: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2.6" fill="${GOLD.mid}" stroke="${GOLD.deep}" stroke-width="1.2"/>` +
  line(
    `M${x - 1.6} ${y - 0.8}Q${x} ${y - 1.8} ${x + 1.4} ${y - 1}`,
    GOLD.lit,
    1,
  );
/** The ship's treasure, all of it, in a chest that stands on (0, 0), lid up. */
const chest = (k: Kit) =>
  airLight(
    0,
    -17,
    24,
    k.radial(
      "air",
      [0, -17, 24],
      [
        [0.25, "#ffe27a", 0.65],
        [1, "#ffe27a", 0],
      ],
    ),
  ) +
  // The inside of the lid, thrown back.
  k.form(
    "M-13.6 -14Q-14.4 -29 0 -30Q14.4 -29 13.6 -14Z",
    clothFill(k, "lid", WOOD, [-13, -28, 13, -14]),
    flat("M-10 -14Q-10.6 -25.4 0 -26Q10.6 -25.4 10 -14Z", WOOD.deep),
  ) +
  line("M-13 -16Q-13.6 -28 0 -28.6Q13.6 -28 13 -16", GOLD.mid, 1.8) +
  lit(
    [
      [-7.6, -14.6],
      [7.4, -14.4],
      [-2.6, -17],
      [3.4, -17.4],
      [0.4, -14],
    ]
      .map(([x, y]) => coin(x, y))
      .join("") +
      path(
        "M-6 -20.6L-2.8 -17.4L-6 -13.4L-9.2 -17.4Z",
        JEWEL,
        ' stroke-width="1.3"',
      ) +
      flat("M-6 -19.4L-8 -17.4H-6Z", "#ffffff", 0.9) +
      dot(8.4, -18, 2.4, 2.4, KRAKEN.lit) +
      dot(7.8, -18.7, 0.8, 0.8, "#ffffff"),
    "#ffe27a",
  ) +
  k.form(
    "M-14.4 -13Q0 -10.4 14.4 -13L13 0Q0 3 -13 0Z",
    clothFill(k, "box", WOOD, [-14, -12, 14, 2]),
    line("M-14.6 -6.4Q0 -3.8 14.6 -6.4", WOOD.deep, 1.3) +
      line("M-9 -14V3M9 -14V3", GOLD.deep, 4) +
      line("M-9 -14V3M9 -14V3", GOLD.mid, 2.6) +
      line("M-15 -11.6Q0 -9 15 -11.6", GOLD.mid, 2.4) +
      line("M-13.6 -12Q0 -9.6 13.6 -12", GOLD.lit, 0.9),
  ) +
  dot(0, -7.6, 3.8, 3.8, INK) +
  dot(0, -7.6, 2.5, 2.5, GOLD.lit) +
  dot(0, -7.6, 0.9, 1.2, INK);
/** Where the tip of the arm that holds it curls up. */
const AT: Record<"down" | "left" | "up", string> = {
  down: "translate(40 127) scale(1.06)",
  left: "translate(51 131) scale(.98)",
  up: "translate(160 127) scale(1.06)",
};
/** In the curl of its left arm, whose tip comes up in front of it. */
export const heldChest = ({ dir, arms }: TailorView): TailoredLayers => {
  if (arms === "raised") return {};
  const drawn = (k: Kit) =>
    heldUp(slungProp("treasure-chest", group(chest(k), AT[dir])));
  return dir === "up" ? { armR: { under: drawn } } : { armL: { under: drawn } };
};
