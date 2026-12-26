import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { strawHat, type StrawHat } from "../../alma-mexicana/props/straw-hat";
import { sewn } from "../../drape";
import { capBill } from "../../stars-stripes/props/cap-bill";
import { star } from "../../stars-stripes/props/star";
import type { Kit } from "../../types";
import { FELT, GOLD, INK, RED } from "./cloth";

const Y = 59,
  TALL = 27;
/** A plume of soft feathers standing in its gold socket. */
const plume =
  path(
    "M-3 0Q-9.6 -7 -7.6 -14Q-8.6 -20 -3.4 -23Q0 -29 4 -23.4Q9 -20 7.6 -13.6Q9.4 -7 3 0Z",
    "#fffaf0",
  ) +
  line(
    "M0 -2V-20M-1 -7L-5 -11M1 -7L5 -11M-1 -13L-4.4 -17M1 -13L4.4 -17",
    "#cdbf9f",
    1.2,
  ) +
  path("M-3.8 -4H3.8L3 3H-3Z", GOLD.mid, ' stroke-width="1.7"');
const HAT: StrawHat = {
  head: "pangrove",
  straw: FELT,
  y: Y,
  brim: 0.6,
  crown: TALL,
  cut: [1.1, 1.02],
  dome: 3,
  plaited: false,
  band: { cloth: RED, wide: 6 },
  worn: (k, on, dir) => {
    const u = dir === "left" ? -0.62 : 0;
    // A gold cord looped across the front, and a braid round the top.
    const cord = [-0.86, -0.43, 0, 0.43, 0.86]
      .slice(1)
      .map((to, i) => {
        const a = on.spot(-0.86 + i * 0.43, Y - 17),
          b = on.spot(to, Y - 17);
        return `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${a.y + 9} ${b.x} ${b.y}`;
      })
      .join("");
    return (
      line(on.level(Y - TALL + 3), GOLD.deep, 5) +
      line(on.level(Y - TALL + 3), GOLD.mid, 3.4) +
      line(cord, INK, 3.6) +
      line(cord, GOLD.mid, 2) +
      line(on.level(Y - 7), GOLD.mid, 1.4) +
      (dir === "up"
        ? ""
        : sewn(
            path(star(7.6, 0.52), GOLD.mid, ' stroke-width="1.8"') +
              dot(0, 0, 1.8, 1.8, GOLD.lit),
            on.spot(u, Y - 12),
          )) +
      capBill(k, dir, { edge: on.along(Y) }, { cloth: FELT, long: 15 })
    );
  },
};
const PLUME: Record<RedesignView, string> = {
  down: `translate(100 ${Y - TALL + 3})`,
  left: `translate(82 ${Y - TALL + 3}) rotate(-6)`,
  up: `translate(100 ${Y - TALL - 1})`,
};
export const shako = (k: Kit, dir: RedesignView) => {
  const feather = group(plume, PLUME[dir]),
    hat = strawHat(k, dir, HAT);
  // From behind it stands on the far side of the crown.
  return dir === "up" ? feather + hat : hat + feather;
};
