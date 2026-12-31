import type { TailoredCostume } from "../../types";
import { bell, farSleeve, lamp, porthole, sleeves } from "./bell";

/**
 * Duskveil "Diving Bell Wisp": it haunts an old diving bell and wears it, the
 * bolted window round its face and the bell's heavy lip at its hem.
 */
export const DUSKVEIL: TailoredCostume = {
  heldOff: true,
  headdress: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        ...(dir === "left" && { under: farSleeve }),
        over: (k) => bell(k, dir),
      },
      tail: { over: lamp },
      head: { over: () => porthole(dir) },
    };
  },
};
