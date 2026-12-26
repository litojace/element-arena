import type { TailoredCostume } from "../types";
import { CINDRAKE } from "./cindrake";
import { TIDEFIN } from "./tidefin";
import { AURALYNX } from "./auralynx";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { TERRADON } from "./terradon";
import { DUSKVEIL } from "./duskveil";
import { COILEMUR } from "./coilemur";
import { VOLTKIT } from "./voltkit";

/** Cyber Mecha, drawn anew for 2.0: a toy robot each, and every one has a job. */
export const CYBER: Readonly<Record<string, TailoredCostume>> = {
  "voltkit-arc-unit": VOLTKIT,
  "cindrake-reactor": CINDRAKE,
  "tidefin-hydro-frame": TIDEFIN,
  "auralynx-prism-mech": AURALYNX,
  "lumoth-photon": LUMOTH,
  "mystowl-psi-core": MYSTOWL,
  "terradon-tank-mk2": TERRADON,
  "duskveil-phantom-os": DUSKVEIL,
  "coilemur-tesla-frame": COILEMUR,
};
