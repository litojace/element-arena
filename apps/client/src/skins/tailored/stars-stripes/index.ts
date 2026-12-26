import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Stars & Stripes, drawn anew for 2.0 (docs/stars-stripes-references.md). */
export const STARS_STRIPES: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-stars-stripes": AURALYNX,
  "cindrake-stars-stripes": CINDRAKE,
  "lumoth-stars-stripes": LUMOTH,
  "mystowl-stars-stripes": MYSTOWL,
  "tidefin-stars-stripes": TIDEFIN,
  "voltkit-stars-stripes": VOLTKIT,
};
