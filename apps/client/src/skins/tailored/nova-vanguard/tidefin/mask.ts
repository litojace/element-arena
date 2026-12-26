import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { headBand } from "../kit/head-band";
import { lightSeam } from "../kit/light";
import { CHANNEL, CORAL, FOAM, NAVY, TIDE } from "./cloth";

/** One broad window, as a diver's mask has it, in a soft pale rim. */
const glass = (k: Kit) =>
  k.form(
    "M-25 -9Q-24 -14 -17 -14.6Q0 -17 17 -14.6Q24 -14 25 -9Q26 2 20 7Q14 10.4 8 8Q4 4.6 0 4.6Q-4 4.6 -8 8Q-14 10.4 -20 7Q-26 2 -25 -9Z",
    clothFill(k, "rim", FOAM, [-24, -14, 22, 8]),
    line("M-22 -8.6Q-21 -11.6 -16 -12Q0 -14.4 16 -12", "#ffffff", 1.6),
  ) +
  k.form(
    "M-20.6 -7.4Q-20 -10.6 -15 -11Q0 -12.8 15 -11Q20 -10.6 20.6 -7.4Q21 1 16.6 4Q13 6 9.6 4.4Q5 .8 0 .8Q-5 .8 -9.6 4.4Q-13 6 -16.6 4Q-21 1 -20.6 -7.4Z",
    k.linear(
      "glass",
      [-18, -12, 18, 6],
      [
        [0, "#e4fdff"],
        [0.4, TIDE],
        [1, "#1b7fc4"],
      ],
    ),
    flat("M-14 6L-5 -14H1L-8 6ZM-4 4L4 -14H6.4L-1.6 4Z", "#ffffff", 0.55),
    { extra: ' stroke-width="1.8"' },
  );
const STRAP: TiltedRing = {
  head: "tidefin",
  brow: 68,
  nape: 78,
  tall: 7,
  thick: 1.2,
};
/** The lamp it finds people by, on the rim. */
const lamp = (x: number, y: number, wide = 1) =>
  group(
    path("M-5 3H5L4 -4Q0 -6 -4 -4Z", CORAL.base, ' stroke-width="1.8"') +
      lightSeam("M-2 -1.6H2", TIDE, CHANNEL, 2.4),
    `translate(${x} ${y}) scale(${wide} 1)`,
  );
export const divingMask = (k: Kit, dir: RedesignView) => {
  const strap = headBand(k, dir, STRAP, NAVY, (run) =>
    line(run(0.3), NAVY.light, 1.3, 0.9),
  );
  if (dir === "up") {
    const [x, y] = ringEdges(STRAP, dir)(0.5)[4];
    return (
      strap +
      path(
        `M${x - 7} ${y - 5}H${x + 7}V${y + 5}H${x - 7}Z`,
        CORAL.base,
        ' stroke-width="1.8"',
      ) +
      dot(x, y, 2, 2, FOAM.base)
    );
  }
  if (dir === "left")
    return (
      strap +
      group(glass(k), "translate(78 61) rotate(-13) scale(.6 .98)") +
      lamp(74, 46, 0.8)
    );
  return strap + group(glass(k), "translate(100 63)") + lamp(100, 48);
};
