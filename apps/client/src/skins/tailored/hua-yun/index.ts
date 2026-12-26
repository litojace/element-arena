import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Hua Yun, drawn anew for 2.0 (docs/hua-yun-references.md). */
export const HUA_YUN: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-hua-yun": AURALYNX,
  "cindrake-hua-yun": CINDRAKE,
  "lumoth-hua-yun": LUMOTH,
  "mystowl-hua-yun": MYSTOWL,
  "tidefin-hua-yun": TIDEFIN,
  "voltkit-hua-yun": VOLTKIT,
};
