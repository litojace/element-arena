import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { LUMOTH } from "./lumoth";
import { SUNBARA } from "./sunbara";
import { TERRADON } from "./terradon";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Alma Mexicana, drawn anew for 2.0 (docs/alma-mexicana-references.md). */
export const ALMA_MEXICANA: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-alma-mexicana": AURALYNX,
  "cindrake-alma-mexicana": CINDRAKE,
  "lumoth-alma-mexicana": LUMOTH,
  "sunbara-alma-mexicana": SUNBARA,
  "terradon-alma-mexicana": TERRADON,
  "tidefin-alma-mexicana": TIDEFIN,
  "voltkit-alma-mexicana": VOLTKIT,
};
