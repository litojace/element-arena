import type { TailoredCostume } from "../types";
import { CINDRAKE } from "./cindrake";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Hua Yun, drawn anew for 2.0 (docs/hua-yun-references.md). */
export const HUA_YUN: Readonly<Record<string, TailoredCostume>> = {
  "cindrake-hua-yun": CINDRAKE,
  "tidefin-hua-yun": TIDEFIN,
  "voltkit-hua-yun": VOLTKIT,
};
