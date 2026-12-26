import { AURALYNX } from "./auralynx";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import type { TailoredCostume } from "../types";
import { CINDRAKE } from "./cindrake";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Sun Dynasty, drawn anew for 2.0 (docs/sun-dynasty-references.md). */
export const SUN_DYNASTY: Readonly<Record<string, TailoredCostume>> = {
  "cindrake-sun-dynasty": CINDRAKE,
  "tidefin-sun-dynasty": TIDEFIN,
  "auralynx-sun-dynasty": AURALYNX,
  "lumoth-sun-dynasty": LUMOTH,
  "mystowl-sun-dynasty": MYSTOWL,
  "voltkit-sun-dynasty": VOLTKIT,
};
