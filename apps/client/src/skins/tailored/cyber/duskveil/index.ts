import type { TailoredCostume } from "../../types";
import { cables, cableSleeves } from "./cables";
import { cowl } from "./cowl";
import { screen } from "./screen";

/**
 * Duskveil "Phantom OS": the ghost in the machine, its face in a screen's
 * frame, a cape of old cables, and a small screen for a lantern.
 */
export const DUSKVEIL: TailoredCostume = {
  whole: true,
  heldOff: true,
  dress: (view) => ({
    ...cableSleeves(view),
    body: { over: (k) => cables(k, view.dir) },
    tail: { over: screen },
    flame: { keep: "", over: (k) => cowl(k, view.dir) },
  }),
};
