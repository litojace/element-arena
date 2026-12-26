import type { TailoredCostume } from "../../types";
import { cape, type Cape } from "../kit/cape";
import { neckerchief } from "../kit/neckerchief";
import { overArms } from "../kit/over-arms";
import { trailHat, type TrailHat } from "../kit/trail-hat";

const INK = "#3d2411";
/** Cut for a loaf of a body: as wide as a poncho. */
const PONCHO: Cape = {
  ink: INK,
  cut: { hem: 142, front: 54, side: [38, 52], sag: 8, parted: 8 },
};
const HAT: TrailHat = { head: "sunbara", y: 60, crown: 20, brim: [12, 7] };

/**
 * Sunbara "Sunset Rambler": in no hurry to arrive, in a cape as wide as a
 * poncho and a hat to watch the sun go down from under.
 */
export const SUNBARA: TailoredCostume = {
  onShoulders: true,
  dress: ({ dir }) => ({
    ...overArms(dir, (k) => cape(k, dir, PONCHO) + neckerchief(k, dir, INK)),
    flame: { keep: "", over: (k) => trailHat(k, dir, HAT) },
  }),
};
