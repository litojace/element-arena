import type { TailoredCostume } from "../types";
import { CINDRAKE } from "./cindrake";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Grand Prix (Epic): one race day, eighteen jobs at the track. */
export const GRAND_PRIX: Readonly<Record<string, TailoredCostume>> = {
  "voltkit-grand-prix": VOLTKIT,
  "cindrake-grand-prix": CINDRAKE,
  "tidefin-grand-prix": TIDEFIN,
};
