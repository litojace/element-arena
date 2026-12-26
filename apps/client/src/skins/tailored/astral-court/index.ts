import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** The Astral Court, drawn anew for 2.0: one velvet garment and a diadem each. */
export const ASTRAL_COURT: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-astral-court": AURALYNX,
  "cindrake-astral-court": CINDRAKE,
  "lumoth-astral-court": LUMOTH,
  "mystowl-astral-court": MYSTOWL,
  "tidefin-astral-court": TIDEFIN,
  "voltkit-astral-court": VOLTKIT,
};
