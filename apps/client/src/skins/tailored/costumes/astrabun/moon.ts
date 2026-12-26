import {
  airLight,
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { holdsEars } from "../../../../champion-redesign/near-ear";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import type { Kit, TailoredLayers, TailorView } from "../../types";

/**
 * The full moon of the eighth month behind its head, with the banyan (cây
 * đa) that Cuội sits under, and a gold hairpin between its ears.
 */
const R = 25;
const MOON: Record<RedesignView, Pt> = {
  down: [100, 40],
  left: [121, 40],
  up: [100, 40],
};
const ROUND = (x: number, y: number) =>
  `M${x - R} ${y}a${R} ${R} 0 1 0 ${R * 2} 0a${R} ${R} 0 1 0 ${-R * 2} 0Z`;
/** Its crown in three heaps, a short trunk, and the roots it lets down. */
const banyan = (x: number, y: number) =>
  flat(
    `M${x - 13} ${y - 3}Q${x - 17} ${y - 9} ${x - 10} ${y - 11}Q${x - 8} ${y - 17} ${x - 1} ${y - 15}Q${x + 6} ${y - 18} ${x + 9} ${y - 12}Q${x + 16} ${y - 11} ${x + 14} ${y - 4}Q${x + 10} ${y - 1} ${x + 5} ${y - 2.6}Q${x} ${y} ${x - 5} ${y - 2.4}Q${x - 9} ${y - 0.4} ${x - 13} ${y - 3}Z`,
    "#c98a2c",
  ) +
  flat(
    `M${x - 3} ${y - 4}Q${x - 2} ${y + 3} ${x - 5.6} ${y + 9}H${x + 6}Q${x + 2.4} ${y + 3} ${x + 3.4} ${y - 4}Z`,
    "#b0701f",
  ) +
  line(
    `M${x - 9} ${y - 3}V${y + 5}M${x - 6} ${y - 3}V${y + 7}M${x + 8} ${y - 3}V${y + 6}M${x + 11} ${y - 4}V${y + 3}`,
    "#b0701f",
    1,
    0.85,
  ) +
  line(
    `M${x - 10} ${y - 9}Q${x - 7} ${y - 13} ${x - 3} ${y - 11.6}M${x + 1} ${y - 13}Q${x + 5} ${y - 15} ${x + 8} ${y - 10}`,
    "#f4c766",
    1.3,
    0.9,
  );
const moon = (k: Kit, [x, y]: Pt) =>
  airLight(
    x,
    y,
    R + 9,
    k.radial(
      "moonair",
      [x, y, R + 9],
      [
        [0.66, "#fff0b0", 0.7],
        [1, "#ffe48a", 0],
      ],
    ),
  ) +
  lit(
    k.form(
      ROUND(x, y),
      k.radial(
        "moonface",
        [x - 8, y - 9, R * 1.8],
        [
          [0, "#fffdf0"],
          [0.5, "#ffeaa2"],
          [1, "#f3bd4a"],
        ],
      ),
      dot(x - 15, y - 9, 5, 4, "#eec466", 0.6) +
        dot(x + 16, y + 9, 5, 4.4, "#dfa540", 0.5) +
        dot(x + 13, y - 15, 3.2, 2.6, "#eec466", 0.6) +
        banyan(x, y + 6) +
        line(ROUND(x, y), "#c98a2c", 3.2),
      { outline: "" },
    ),
    "#fff3c4",
  );

/** A crescent of gold on a pin, a jade bead in it, a drop hanging from it. */
const hairpin = (k: Kit, x: number, y: number) =>
  path(
    `M${x - 11} ${y - 6}Q${x - 9} ${y + 6.6} ${x} ${y + 6.8}Q${x + 9} ${y + 6.6} ${x + 11} ${y - 6}Q${x + 6} ${y + 1.6} ${x} ${y + 1.4}Q${x - 6} ${y + 1.6} ${x - 11} ${y - 6}Z`,
    k.linear(
      "pin",
      [x - 6, y - 6, x + 4, y + 8],
      [
        [0, "#fff6c8"],
        [0.5, "#f5c24a"],
        [1, "#b0701c"],
      ],
    ),
    ' stroke-width="1.6"',
  ) +
  dot(x, y + 0.6, 4.1, 4.1, "#1f5a44") +
  dot(x, y + 0.6, 3, 3, "#58c897") +
  dot(x - 1, y - 0.6, 1, 1, "#ffffff") +
  line(`M${x} ${y + 7}v3`, "#b0701c", 1.2) +
  dot(x, y + 12, 2.6, 3, "#1f5a44") +
  dot(x, y + 12, 1.7, 2.1, "#8be0b8");

/** From behind it is the same moon, its other face turned to us. */
const moonBehind = (k: Kit, dir: RedesignView) =>
  dir === "up" ? mirrored(moon(k, MOON.up)) : moon(k, MOON[dir]);

export const moonlit = ({ dir }: TailorView): TailoredLayers => ({
  // The nearest thing of all from behind, as anything on the back is.
  [dir === "up" ? "flame" : "earFar"]: {
    [dir === "up" ? "over" : "under"]: (k: Kit) => moonBehind(k, dir),
  },
  ...(dir !== "up" && {
    // The moon rides its ears, and the pin keeps them from swinging it.
    ears: {
      over: (k: Kit) =>
        holdsEars(
          dir === "left"
            ? group(
                hairpin(k, 0, 0),
                "translate(80 64) rotate(-24) scale(.8 1)",
              )
            : hairpin(k, 100, 60),
        ),
    },
  }),
});
