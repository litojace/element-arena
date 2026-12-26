import type { TailoredCostume } from "../types";
import { VOLTKIT } from "./voltkit";
import { CINDRAKE } from "./cindrake";
import { TIDEFIN } from "./tidefin";
import { AURALYNX } from "./auralynx";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { TERRADON } from "./terradon";
import { DUSKVEIL } from "./duskveil";
import { COILEMUR } from "./coilemur";

/** Hero Squad (Epic): eighteen heroes of their own, each with one light. */
export const HERO_SQUAD: Readonly<Record<string, TailoredCostume>> = {
  "voltkit-hero-squad": VOLTKIT,
  "cindrake-hero-squad": CINDRAKE,
  "tidefin-hero-squad": TIDEFIN,
  "auralynx-hero-squad": AURALYNX,
  "lumoth-hero-squad": LUMOTH,
  "mystowl-hero-squad": MYSTOWL,
  "terradon-hero-squad": TERRADON,
  "duskveil-hero-squad": DUSKVEIL,
  "coilemur-hero-squad": COILEMUR,
};
