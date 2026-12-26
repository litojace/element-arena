import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Rainy Day, drawn anew for 2.0: a raincoat each, and a trick to stay dry. */
export const RAINY_DAY: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-rainy-day": AURALYNX,
  "cindrake-rainy-day": CINDRAKE,
  "lumoth-rainy-day": LUMOTH,
  "mystowl-rainy-day": MYSTOWL,
  "tidefin-rainy-day": TIDEFIN,
  "voltkit-rainy-day": VOLTKIT,
};
