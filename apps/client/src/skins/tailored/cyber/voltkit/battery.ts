import { flat, line, path } from "../../../../champion-redesign/kit";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { CHROME, INK, RUBBER } from "../props/paint";
import { softLight } from "../../neon-campus/props/soft-light";
import { GOLD, SPARK } from "./cloth";

/** Three cells behind glass. */
const CELLS =
  path(
    "M-7 -21.6H7Q8.6 -21.6 8.6 -20V-7Q8.6 -5.4 7 -5.4H-7Q-8.6 -5.4 -8.6 -7V-20Q-8.6 -21.6 -7 -21.6Z",
    "#0d3a4c",
    ' stroke-width="1.8"',
  ) +
  [-18.2, -13.5, -8.8]
    .map(
      (y) =>
        line(`M-4.8 ${y}H4.8`, SPARK, 3.2) +
        line(`M-4.6 ${y - 0.5}H0`, "#ffffff", 1.2, 0.95),
    )
    .join("");
/** The battery it delivers, standing on (0, 0). */
export const battery = (k: Kit) =>
  softLight(k, [0, -16, 19], SPARK) +
  path("M-4 -30.6H4V-27H-4Z", CHROME.base, ' stroke-width="1.9"') +
  plate(k, "can", "M-11 -27.6Q0 -30 11 -27.6V-1.6Q0 1.6 -11 -1.6Z", GOLD, {
    span: [-11, -20, 11, -10],
    rim: 0,
  }) +
  flat("M-11 -27.6Q0 -30 11 -27.6V-24Q0 -26 -11 -24Z", RUBBER.base) +
  flat("M-11 -4.6Q0 -1.8 11 -4.6V-1.6Q0 1.6 -11 -1.6Z", RUBBER.base) +
  CELLS +
  line("M-11 -27.6Q0 -30 11 -27.6V-1.6Q0 1.6 -11 -1.6Z", INK, 1.9);
