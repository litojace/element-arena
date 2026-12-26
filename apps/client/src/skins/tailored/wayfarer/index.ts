import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { COILEMUR } from "./coilemur";
import { LUMOTH } from "./lumoth";
import { VOLTKIT } from "./voltkit";
import { WOMBOLDER } from "./wombolder";

/** Wayfarer, drawn anew for 2.0: moss canvas, tan leather and a compass pin. */
export const WAYFARER: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-wayfarer": AURALYNX,
  "cindrake-wayfarer": CINDRAKE,
  "coilemur-wayfarer": COILEMUR,
  "lumoth-wayfarer": LUMOTH,
  "voltkit-wayfarer": VOLTKIT,
  "wombolder-wayfarer": WOMBOLDER,
};
