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

/** Starlight Idol, drawn anew for 2.0 (docs/starlight-idol-references.md). */
export const STARLIGHT_IDOL: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-starlight-idol": AURALYNX,
  "cindrake-starlight-idol": CINDRAKE,
  "coilemur-starlight-idol": COILEMUR,
  "duskveil-starlight-idol": DUSKVEIL,
  "lumoth-starlight-idol": LUMOTH,
  "mystowl-starlight-idol": MYSTOWL,
  "terradon-starlight-idol": TERRADON,
  "tidefin-starlight-idol": TIDEFIN,
  "voltkit-starlight-idol": VOLTKIT,
};
