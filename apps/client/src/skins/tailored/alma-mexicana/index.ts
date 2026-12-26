import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { SUNBARA } from "./sunbara";
import { TERRADON } from "./terradon";

/** Alma Mexicana, drawn anew for 2.0 (docs/alma-mexicana-references.md). */
export const ALMA_MEXICANA: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-alma-mexicana": AURALYNX,
  "sunbara-alma-mexicana": SUNBARA,
  "terradon-alma-mexicana": TERRADON,
};
