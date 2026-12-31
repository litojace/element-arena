import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { coat } from "./coat";
import { hood } from "./hood";

/**
 * Wombolder "Daruma": padded all round in the red of the lucky doll that gets
 * up each time it is knocked down, hood and coat, with one of them in its paw.
 */
export const WOMBOLDER: TailoredCostume = {
  ownCrest: true,
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    body: { over: coat(view) },
    head: { over: hood(view.dir) },
  }),
};
