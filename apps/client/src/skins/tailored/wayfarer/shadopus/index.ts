import type { TailoredCostume } from "../../types";
import { hipSatchel } from "../kit/at-the-hip";
import { cape, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";
import { overArms } from "../kit/over-arms";
import { hoodDown } from "./hood";

const INK = "#31180d";
const CAPE: Cape = {
  ink: INK,
  cut: { hem: 133, front: 38, side: [28, 35], parted: 5 },
};

/**
 * Shadopus "Deepwater Rover": up from the deep to see where the rivers start,
 * its hood down for once.
 */
export const SHADOPUS: TailoredCostume = {
  onShoulders: true,
  dress: ({ dir }) =>
    overArms(
      dir,
      (k) => cape(k, dir, CAPE) + neckerchief(k, dir, INK) + hoodDown(k, dir),
      (k) => hipSatchel(k, dir, { ink: INK, size: 0.86, by: [-6, -1] }),
    ),
};
