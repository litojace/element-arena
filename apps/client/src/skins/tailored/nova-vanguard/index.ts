import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Nova Vanguard: one crew, eighteen jobs. */
export const NOVA_VANGUARD: Readonly<Record<string, TailoredCostume>> = {
  "voltkit-nova-vanguard": VOLTKIT,
  "cindrake-nova-vanguard": CINDRAKE,
  "tidefin-nova-vanguard": TIDEFIN,
  "auralynx-nova-vanguard": AURALYNX,
  "lumoth-nova-vanguard": LUMOTH,
  "mystowl-nova-vanguard": MYSTOWL,
};
