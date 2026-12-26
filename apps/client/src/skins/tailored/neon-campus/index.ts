import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { COILEMUR } from "./coilemur";
import { DUSKVEIL } from "./duskveil";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { TERRADON } from "./terradon";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Neon Campus, drawn anew for 2.0: a school club each. */
export const NEON_CAMPUS: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-neon-campus": AURALYNX,
  "cindrake-neon-campus": CINDRAKE,
  "coilemur-neon-campus": COILEMUR,
  "duskveil-neon-campus": DUSKVEIL,
  "lumoth-neon-campus": LUMOTH,
  "mystowl-neon-campus": MYSTOWL,
  "terradon-neon-campus": TERRADON,
  "tidefin-neon-campus": TIDEFIN,
  "voltkit-neon-campus": VOLTKIT,
};
