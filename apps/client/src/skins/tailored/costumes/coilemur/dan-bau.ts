import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { danBau, type DanBau } from "../../props/dan-bau";
import type { Kit } from "../../types";
import { INK, WINE } from "./cloth";

/**
 * The instrument, carried before him at the waist as he walks and plays: it
 * hangs from a cloth strap round his neck, so it stays there when a paw lets go
 * to cast, and both paws bear it from below.
 */
const HELD: Record<RedesignView, DanBau> = {
  down: { foot: [50, 133.4], lean: 0.6, rodOut: 10 },
  left: { foot: [52, 136], lean: 5, seen: 0.56, rodOut: 46 },
  up: { foot: [150, 133.4], lean: 0.6, rodOut: 10, turned: true },
};
/** The strap's two runs, from the collar down to the ends of the box. */
const STRAP: Record<"down" | "left", readonly (readonly Pt[])[]> = {
  down: [
    [
      [87, 113],
      [76, 121],
      [60, 133],
    ],
    [
      [113, 113],
      [124, 122],
      [133, 133],
    ],
  ],
  left: [
    [
      [84, 111],
      [76, 121],
      [66, 137],
    ],
    [
      [100, 112],
      [99, 124],
      [96, 141],
    ],
  ],
};
const strap = (runs: readonly (readonly Pt[])[]) =>
  runs
    .map((run) => {
      const d = smooth(run, false);
      return (
        line(d, INK, 5.4) +
        line(d, WINE.base, 3.6) +
        line(d, WINE.light, 1, 0.6)
      );
    })
    .join("");
/** In front of the gown; from behind only its end shows, past his side. */
export const instrument = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? ""
    : strap(STRAP[dir]) + slungProp("dan-bau", danBau(k, HELD[dir]));
export const instrumentBehind = (k: Kit, dir: RedesignView) =>
  dir === "up" ? danBau(k, HELD.up) : "";
