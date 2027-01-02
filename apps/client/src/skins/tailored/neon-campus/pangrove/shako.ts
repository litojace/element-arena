import { clothFront, edgeOn } from "../../props/edge-on";
import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import { capBill } from "../../stars-stripes/props/cap-bill";
import { star } from "../../stars-stripes/props/star";
import type { Kit } from "../../types";
import { FELT, GOLD, INK, RED } from "./cloth";
import { softLight } from "../props/soft-light";

const Y = 59,
  TALL = 25;
/** A plume as round as a brush, fluffed at its rim, in its gold socket. */
const plume =
  path(
    "M-3 0Q-8 -3 -7.4 -7Q-10.4 -10 -8.4 -14Q-10.4 -18 -7 -21Q-7 -26 -2.6 -26Q0 -29.4 2.6 -26Q7 -26 7 -21Q10.4 -18 8.4 -14Q10.4 -10 7.4 -7Q8 -3 3 0Z",
    "#fffaf0",
  ) +
  line(
    "M-4.4 -8Q-3 -5 -1.4 -3.6M4.4 -8Q3 -5 1.4 -3.6M-4.6 -16Q-3.4 -13 -1.6 -11.4M4.6 -16Q3.4 -13 1.6 -11.4M-1.8 -21.6Q0 -18.6 1.8 -21.6",
    "#cdbf9f",
    1.3,
  ) +
  path("M-3.8 -4H3.8L3 3H-3Z", GOLD.mid, ' stroke-width="1.7"');
const TOP = Y - TALL,
  /** Where the red band round its foot begins. */
  BAND = Y - 7;
/** A gold cord looped across it. */
const cordOn = (on: Drape) =>
  [-0.86, -0.43, 0, 0.43]
    .map((u) => {
      const a = on.spot(u, Y - 17),
        b = on.spot(u + 0.43, Y - 17);
      return `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${a.y + 9} ${b.x} ${b.y}`;
    })
    .join("");
/** A stiff felt crown, a little wider at its top than at the brow. */
const BADGE = star(7.6, 0.52);
const badge = (k: Kit) =>
  softLight(k, [0, 0, 16], GOLD.lit) +
  path(BADGE, GOLD.mid, ' stroke-width="1.8"') +
  dot(0, 0, 1.8, 1.8, GOLD.lit);
const crown = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("pangrove", dir, Y),
    [l, r] = [a - 1, b + 1];
  const on = drape([
    [TOP, l - 3, r + 3, 5],
    [Y, l, r, 5],
  ]);
  const cord = cordOn(on);
  return (
    k.form(
      on.band(TOP, Y).replace(/^M(\S+) (\S+?)C.*?L/, (_, x, y) => {
        const end = on.spot(1, TOP);
        return `M${x} ${y}Q${(l + r) / 2} ${TOP - 6} ${end.x} ${end.y}L`;
      }),
      clothFill(k, "shako", FELT, [l, TOP, r, Y]),
      path(on.band(BAND, Y + 1), RED.base, ' stroke="none"') +
        line(on.level(Y - 1.6), RED.deep, 2.4, 0.7) +
        line(on.level(BAND + 2), RED.light, 1, 0.8) +
        line(on.level(BAND), GOLD.mid, 1.8) +
        line(cord, INK, 3.6) +
        line(cord, GOLD.mid, 2) +
        line(on.level(TOP + 2), GOLD.deep, 5.4) +
        line(on.level(TOP + 2), GOLD.mid, 3.6),
    ) +
    (dir === "up"
      ? ""
      : dir === "left"
        ? edgeOn(clothFront(on, Y - 12), {
            shape: BADGE,
            wall: GOLD.deep,
            face: badge(k),
            deep: 1.8,
            wide: 0.52,
          })
        : sewn(badge(k), on.spot(0, Y - 12))) +
    capBill(k, dir, { edge: on.along(Y) }, { cloth: FELT, long: 15 })
  );
};
/** Low enough to stay in the picture's frame from behind, where it stands higher. */
const PLUME_SIZE = 0.86;
const PLUME: Record<RedesignView, string> = {
  down: `translate(100 ${Y - TALL + 3})`,
  left: `translate(82 ${Y - TALL + 3}) rotate(-6)`,
  up: `translate(100 ${Y - TALL})`,
};
export const shako = (k: Kit, dir: RedesignView) => {
  const feather = group(plume, `${PLUME[dir]} scale(${PLUME_SIZE})`),
    hat = `<g data-hat="worn">${crown(k, dir)}</g>`;
  // From behind it stands on the far side of the crown.
  return dir === "up" ? feather + hat : hat + feather;
};
