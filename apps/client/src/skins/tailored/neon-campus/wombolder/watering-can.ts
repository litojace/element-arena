import { dot, group, line, path } from "../../../../champion-redesign/kit";
import { hungFromPaw } from "../../alma-mexicana/held";
import type { Kit, TailorView } from "../../types";
import { ENAMEL, INK, PAW, SPROUT } from "./cloth";
import { softLight } from "../props/soft-light";

/** An enamel watering can hung by its handle from (0, 0), a leaf painted on. */
const can = (k: Kit) => {
  const enamel = k.linear(
    "enamel",
    [-11, 8, 12, 24],
    [
      [0, ENAMEL.lit],
      [0.4, ENAMEL.mid],
      [1, ENAMEL.deep],
    ],
  );
  const handle = "M-9.6 10Q-10 0 0 0Q10 0 9.6 10",
    spout = "M-9 21Q-16 19 -18.6 9";
  return (
    line(spout, INK, 8) +
    line(spout, ENAMEL.mid, 4.4) +
    line("M-10 18.6Q-15 17 -17.4 9", ENAMEL.lit, 1.2, 0.9) +
    // The rose at its end, with its holes.
    group(
      path("M-5.4 -4Q0 -6.6 5.4 -4L2.4 3H-2.4Z", ENAMEL.mid) +
        dot(-2.4, -3.2, 0.7, 0.7, INK) +
        dot(0, -3.6, 0.7, 0.7, INK) +
        dot(2.4, -3.2, 0.7, 0.7, INK),
      "translate(-19.4 5.4) rotate(-18)",
    ) +
    line(handle, INK, 6) +
    line(handle, ENAMEL.deep, 3.2) +
    k.form(
      "M-10.6 9.4Q0 6.6 10.6 9.4L12 24.6Q0 28 -12 24.6Z",
      enamel,
      line("M-11 12.6Q0 9.6 11 12.6", ENAMEL.lit, 1.6) +
        line("M-12 22Q0 25 12 22", ENAMEL.deep, 1.8) +
        softLight(k, [0.4, 17, 11], "#e4ff8a") +
        path(
          "M-4.4 20.6Q-5.6 13.8 4.6 12.8Q5.4 21.6 -4.4 20.6Z",
          SPROUT,
          ' stroke-width="1.4"',
        ) +
        line("M-4.6 21.4Q-1 18 2.4 15.4", INK, 1),
    )
  );
};
/** Its spout points ahead, which from behind is the other way. */
const mirroredCan = (k: Kit) => group(can(k), "scale(-1 1)");
const GRIPS: Parameters<typeof hungFromPaw>[3] = {
  down: { at: [56.5, 140.9], wrist: [67.5, 129.9] },
  left: { at: [59.8, 141], wrist: [71.8, 128] },
  up: { at: [143.5, 140.9], wrist: [132.5, 129.9] },
};
const ahead = hungFromPaw("watering-can", PAW, can, GRIPS),
  behind = hungFromPaw("watering-can", PAW, mirroredCan, GRIPS);
export const heldCan = (view: TailorView) =>
  (view.armsDir === "up" ? behind : ahead)(view);
