import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { BOLT, CREAM, INK } from "./cloth";

const R = 13.4;
const brass = (k: Kit) =>
  k.linear(
    "brass",
    [-12, -28, 12, -2],
    [
      [0, GOLD.lit],
      [0.45, GOLD.mid],
      [1, GOLD.deep],
    ],
  );
/** The ring it hangs by and the foot it stands on. */
const fittings = (k: Kit) =>
  `<circle cx="0" cy="-31.4" r="3.6" fill="none" stroke="${INK}" stroke-width="4.4"/><circle cx="0" cy="-31.4" r="3.6" fill="none" stroke="${GOLD.mid}" stroke-width="2"/>` +
  path("M-8 -4H8L9.6 1Q0 3.4 -9.6 1Z", brass(k), ' stroke-width="1.9"');
const ROSE = "M0 -10L2.2 -2.2L10 0L2.2 2.2L0 10L-2.2 2.2L-10 0L-2.2 -2.2Z";
/**
 * The storm compass, standing on (0, 0): its needle is a bolt, and points at
 * weather instead of north.
 */
export const compass = (k: Kit, dir: RedesignView) =>
  airLight(
    0,
    -15,
    25,
    k.radial(
      "air",
      [0, -15, 25],
      [
        [0.4, BOLT, 0.5],
        [1, BOLT, 0],
      ],
    ),
  ) +
  fittings(k) +
  group(
    dot(0, 0, R + 1.9, R + 1.9, INK) +
      dot(0, 0, R, R, brass(k)) +
      (dir === "up"
        ? // Its back: turned brass, a rose cut in it.
          `<circle r="9.6" fill="none" stroke="${GOLD.deep}" stroke-width="1.5"/>` +
          flat(ROSE, GOLD.deep, 0.65) +
          line("M-9 -6Q-6 -10 -1 -11", "#ffffff", 1.8, 0.8)
        : dot(0, 0, 10.6, 10.6, INK) +
          dot(0, 0, 9.6, 9.6, CREAM.light) +
          flat("M-9.6 0A9.6 9.6 0 0 0 9.6 0Q0 5 -9.6 0Z", CREAM.deep, 0.35) +
          group(flat(ROSE, "#9fb4dc", 0.95), "scale(.86)") +
          lit(
            path(
              "M4 -8.6L-4.6 1.4H-.6L-4 8.6L4.8 -1.6H.8Z",
              BOLT,
              ` stroke="${INK}" stroke-width="1.6"`,
            ),
            BOLT,
          ) +
          line("M-7.4 -3.6Q-5.6 -7 -2.4 -8", "#ffffff", 1.6, 0.95)),
    "translate(0 -15)",
  );
