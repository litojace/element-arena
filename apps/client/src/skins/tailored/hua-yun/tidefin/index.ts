import { seatOf, trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { browBand } from "../brow-band";
import { arms } from "./arms";
import { INK, RED, WHITE } from "./cloth";
import { vest } from "./vest";

/**
 * Tidefin "Longzhou": a dragon-boat paddler in a river-blue vest and rolled
 * white trousers, a red band round the brow, its paddle painted with the
 * dragon's eye.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [158.6, 164], longer: 2 },
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, WHITE),
    body: { over: (k) => seatOf(k, view.dir, WHITE) + vest(k, view.dir) },
    head: { over: (k) => browBand(k, view.dir, { cloth: RED, ink: INK }) },
  }),
};
