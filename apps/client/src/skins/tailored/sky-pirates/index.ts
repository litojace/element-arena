import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Sky Pirates: one airship, eighteen jobs aboard. */
export const SKY_PIRATES: Readonly<Record<string, TailoredCostume>> = {
  "voltkit-sky-pirates": VOLTKIT,
  "cindrake-sky-pirates": CINDRAKE,
  "tidefin-sky-pirates": TIDEFIN,
  "auralynx-sky-pirates": AURALYNX,
  "lumoth-sky-pirates": LUMOTH,
  "mystowl-sky-pirates": MYSTOWL,
};
