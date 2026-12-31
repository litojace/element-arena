import { flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { browBand } from "../../neon-campus/props/brow-band";
import type { Kit } from "../../types";
import { DUSK, GOLD } from "./cloth";

/** A visor of sea glass cut like a new moon, pushed up between the ears. */
const crescent = (k: Kit) =>
  k.form(
    "M-27 5Q-23 -17 0 -18Q23 -17 27 5Q15 -4.6 0 -4.6Q-15 -4.6 -27 5Z",
    k.linear(
      "visor",
      [-18, -16, 16, 4],
      [
        [0, "#e9fbff"],
        [0.4, "#8fd3f0"],
        [1, "#4a7fc8"],
      ],
    ),
    line("M-25 1.4Q-15 -7 0 -7.2Q15 -7 25 1.4", GOLD.base, 2.4) +
      flat("M-16 -10Q-10 -15 -1 -15.4Q-9 -12.4 -13 -7.6Z", "#ffffff", 0.9),
  );
export const crescentVisor = (k: Kit, dir: RedesignView) =>
  browBand(k, dir, {
    head: "astrabun",
    brow: 69,
    nape: 77,
    tall: 8,
    thick: 1,
    cloth: DUSK,
    stripes: [[0.5, GOLD.base, 1.8]],
  }) +
  (dir === "up"
    ? ""
    : group(
        crescent(k),
        dir === "left"
          ? "translate(76 67) rotate(-13) scale(.62 1)"
          : "translate(100 67)",
      ));
