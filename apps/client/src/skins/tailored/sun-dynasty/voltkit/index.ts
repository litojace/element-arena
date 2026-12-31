import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { collared } from "../worn-collar";
import { COLLAR, corselet, KILT_FALL } from "./corselet";
import { plumedBand } from "./plumed-band";

/**
 * Voltkit "Storm Charioteer": a driver of the king's chariots in a corselet of
 * lapis scales over a pleated kilt, a gold band with an ostrich plume like his
 * horses' own, and a wheel in the paw.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: KILT_FALL,
  onShoulders: true,
  dress: (view) => ({
    ...arms(view),
    ...collared(view.dir, corselet(view.dir), COLLAR),
    head: plumedBand(view.dir),
  }),
};
