import type { TailoredCostume } from "../../types";
import { beacon } from "./beacon";
import { cape, capeSleeves } from "./cape";
import { headset } from "./headset";

/**
 * Duskveil "Echo Beacon": the crew's signaler, who calls into the dark and
 * listens for what comes back, in a wide cape with the echo worked on it.
 */
export const DUSKVEIL: TailoredCostume = {
  heldOff: true,
  dress: (view) => ({
    ...capeSleeves(view),
    body: { over: (k) => cape(k, view.dir) },
    tail: { over: beacon },
    flame: { keep: "", over: (k) => headset(k, view.dir) },
  }),
};
