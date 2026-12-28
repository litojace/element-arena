import type { TailoredCostume } from "../../types";
import { hipSatchel } from "../kit/at-the-hip";
import { cape, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";
import { overArms } from "../kit/over-arms";

const INK = "#3d2411";
/** Cut for a loaf of a body: as wide as a poncho. */
const PONCHO: Cape = {
  ink: INK,
  cut: { hem: 142, front: 54, side: [38, 52], sag: 7, parted: 8 },
};

/**
 * Sunbara "Sunset Rambler": in no hurry to arrive, in a cape as wide as a
 * poncho, its satchel packed for one more sunset.
 */
export const SUNBARA: TailoredCostume = {
  onShoulders: true,
  dress: ({ dir }) =>
    overArms(
      dir,
      (k) =>
        hipSatchel(k, dir, { ink: INK, size: 0.8, by: [5, 7] }) +
        cape(k, dir, PONCHO) +
        neckerchief(k, dir, INK),
    ),
};
