import type { Kit, TailoredCostume } from "../../types";
import { hipSatchel, type HipSatchel } from "../kit/at-the-hip";
import { cape, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";
import { overArms } from "../kit/over-arms";
import { hoodDown } from "./hood";

const INK = "#31180d";
const CAPE: Cape = {
  ink: INK,
  cut: { hem: 133, front: 38, side: [28, 35], parted: 5 },
};

const BAG: HipSatchel = { ink: INK, size: 0.86, by: [-6, -1] };
const UNDER_CAPE = "M50 134Q100 148 150 134V200H50Z";
/** What is drawn of the tail: its root ends under the bag. */
const PAST_BAG = "M107 0H300V200H107Z";

/**
 * Shadopus "Deepwater Rover": up from the deep to see where the rivers start,
 * its hood down for once.
 */
export const SHADOPUS: TailoredCostume = {
  onShoulders: true,
  dress: ({ dir }) => {
    const bag = (k: Kit) => hipSatchel(k, dir, BAG);
    return {
      ...overArms(
        dir,
        (k) => cape(k, dir, CAPE) + neckerchief(k, dir, INK) + hoodDown(k, dir),
        bag,
      ),
      // It hangs where the tail grows out: from behind it lies over that, its
      // strap still under the cape.
      ...(dir === "up" && {
        shoulder: { over: (k) => k.cut(bag(k), UNDER_CAPE) },
        tail: { keep: PAST_BAG },
      }),
    };
  },
};
