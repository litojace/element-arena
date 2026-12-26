import type { TailoredCostume } from "../../types";
import { hipSatchel } from "../kit/at-the-hip";
import { cape, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";
import { overArms } from "../kit/over-arms";

const INK = "#682f1b";
const CAPE: Cape = {
  ink: INK,
  cut: { hem: 139, front: 36, side: [31, 33], sag: 9, parted: 0 },
};

/**
 * Glacelle "Glacial Navigator": where it is always cold the cape stays closed,
 * the fins kept warm under it.
 */
export const GLACELLE: TailoredCostume = {
  onShoulders: true,
  dress: ({ dir }) =>
    overArms(
      dir,
      (k) =>
        hipSatchel(k, dir, { ink: INK, size: 0.84, by: [-8, 2] }) +
        cape(k, dir, CAPE) +
        neckerchief(k, dir, INK),
    ),
};
