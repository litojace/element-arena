import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn } from "../../drape";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { robotBody } from "../props/body";
import { CHROME, enamel, INK } from "../props/paint";
import { heldChick } from "./chick";
import { BLUSH, BRASS, PINK } from "./cloth";
import { thinkingCap } from "./dome";

const CAPS = {
  cloth: enamel(PINK),
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) =>
    line(hem, INK, 6.4) + line(hem, CHROME.base, 4) + line(hem, "#ffffff", 1.1),
} as const;
/** A wave of its thoughts on a small round dial. */
const DIAL =
  path(
    "M-12.6 -9.4H12.6Q15 -9.4 15 -7V7Q15 9.4 12.6 9.4H-12.6Q-15 9.4 -15 7V-7Q-15 -9.4 -12.6 -9.4Z",
    BRASS.base,
    ' stroke-width="1.9"',
  ) +
  path(
    "M-10.6 -6.4H10.6Q12 -6.4 12 -5V5Q12 6.4 10.6 6.4H-10.6Q-12 6.4 -12 5V-5Q-12 -6.4 -10.6 -6.4Z",
    "#3b2a55",
    ' stroke-width="1.4"',
  ) +
  line(
    "M-9.6 1Q-7 -5 -4.4 1Q-1.8 6 .8 0Q3.2 -5 5.6 .4Q7.4 3.4 9.6 1",
    "#ffc6ea",
    1.8,
  );
/** The lid of its workings behind, with a screw in each corner. */
const LID =
  path(
    "M-14 -11Q0 -13 14 -11V11Q0 14 -14 11Z",
    BLUSH.base,
    ' stroke-width="1.9"',
  ) +
  line("M-8 -4H8M-8 0H8M-8 4H8", PINK.deep, 1.7) +
  [-1, 1]
    .flatMap((x) => [-8, 9].map((y) => dot(x * 11, y, 1.3, 1.3, INK)))
    .join("");
const body = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, {
    paint: PINK,
    hips: BLUSH,
    worked: (_, on) =>
      dir === "up"
        ? sewn(LID, on.spot(0, 134))
        : sewn(DIAL, on.spot(frontOf(dir), 133)),
  });

/**
 * Mystowl "Psi Core": a thinking robot whose wheels turn under a clear dome,
 * and the robot chick it teaches under its wing.
 */
export const MYSTOWL: TailoredCostume = {
  whole: true,
  heldOff: true,
  dress: ({ dir }) => {
    const caps = wingCaps(dir, CAPS);
    return {
      wings:
        dir === "down"
          ? { over: (k) => caps(k) + heldChick(k, dir) }
          : dir === "up"
            ? { under: (k) => heldChick(k, dir), over: caps }
            : { over: caps },
      body: {
        ...(dir === "left" && { under: (k: Kit) => heldChick(k, dir) }),
        over: (k) => body(k, dir),
      },
      flame: { keep: "", over: (k) => thinkingCap(k, dir) },
    };
  },
};
