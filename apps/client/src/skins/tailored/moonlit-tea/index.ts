import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Moonlit Tea, drawn anew for 2.0 (docs/moonlit-tea-references.md). */
export const MOONLIT_TEA: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-moonlit-tea": AURALYNX,
  "cindrake-moonlit-tea": CINDRAKE,
  "lumoth-moonlit-tea": LUMOTH,
  "mystowl-moonlit-tea": MYSTOWL,
  "tidefin-moonlit-tea": TIDEFIN,
  "voltkit-moonlit-tea": VOLTKIT,
};
