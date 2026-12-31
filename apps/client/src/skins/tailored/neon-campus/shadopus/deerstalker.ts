import { group, line, path, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { seam } from "../../folds";
import { capBill } from "../../stars-stripes/props/cap-bill";
import {
  capPlaces,
  closeCap,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { INK, LINING, TWEED } from "./cloth";
import { windowCheck } from "./tweed";

const TOP = 27;
const CAP: CloseCap = {
  head: "shadopus",
  cloth: TWEED,
  brow: 62,
  nape: 66,
  top: TOP,
  past: 2,
  full: 0.62,
  worn: (_, { round, rib, edge }, dir) => {
    const turned = smooth(edge, false);
    return (
      windowCheck(round, [40, 50], TOP, 70) +
      (dir === "left" ? [-0.5, 0.4] : [-0.4, 0.4])
        .map((u) => seam(rib(u), TWEED, 1.4))
        .join("") +
      line(turned, LINING.base, 7)
    );
  },
};
/** The ear flaps, folded up over the crown and tied there with a ribbon. */
const flap = (k: Kit, way: 1 | -1, x: number) =>
  group(
    k.form(
      "M-2 30Q-1 8 -15 1Q-26 9 -25 30Q-14 35 -2 30Z",
      k.linear(
        "flap",
        [-24, 6, -2, 30],
        [
          [0, TWEED.light],
          [0.5, TWEED.base],
          [1, TWEED.deep],
        ],
      ),
      line("M-5 28Q-5 12 -15 5.4Q-22 12 -21.6 28", LINING.base, 1.2, 0.8),
    ),
    `translate(${x} ${TOP + 1}) scale(${way} 1)`,
  );
const ribbon =
  path(
    "M0 0Q-9 -9 -13 -3.4Q-12.6 4 0 0Q9 -9 13 -3.4Q12.6 4 0 0Z",
    LINING.base,
    ' stroke-width="1.8"',
  ) +
  line("M-10 -3.4Q-6 -3.6 -3 -1M10 -3.4Q6 -3.6 3 -1", LINING.light, 1.1) +
  path("M-2.6 -2.6H2.6V2.6H-2.6Z", LINING.light, ' stroke-width="1.6"');
export const deerstalker = (k: Kit, dir: RedesignView) => {
  const on = capPlaces(dir, CAP),
    { middle } = on;
  const bills =
    capBill(k, dir, on, { cloth: TWEED, long: 19 }) +
    capBill(k, dir, on, { cloth: TWEED, long: 19, backwards: true });
  // In profile the near flap alone, over the middle of the crown.
  const flaps =
    dir === "left"
      ? flap(k, 1, middle + 13)
      : flap(k, 1, middle) + flap(k, -1, middle);
  return `<g stroke="${INK}">${closeCap(k, dir, CAP)}${flaps}${group(ribbon, `translate(${middle} ${TOP + 1})`)}${bills}</g>`;
};
