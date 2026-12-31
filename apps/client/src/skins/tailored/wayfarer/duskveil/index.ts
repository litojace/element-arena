import type { TailoredCostume } from "../../types";
import { hipSatchel } from "../kit/at-the-hip";
import { cape, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";
import { overArms } from "../kit/over-arms";

const INK = "#31180d";
const CAPE: Cape = {
  ink: INK,
  cut: { hem: 139, front: 45, side: [34, 41], parted: 6 },
};

/**
 * Duskveil "Lantern Wanderer": out when the others are asleep, its own light in
 * its hand and a short cape over the sleeves of its robe.
 */
export const DUSKVEIL: TailoredCostume = {
  onShoulders: true,
  dress: ({ dir }) =>
    overArms(
      dir,
      (k) =>
        hipSatchel(k, dir, { ink: INK, size: 0.88, by: [-8, 4] }) +
        cape(k, dir, CAPE) +
        neckerchief(k, dir, INK),
    ),
};
