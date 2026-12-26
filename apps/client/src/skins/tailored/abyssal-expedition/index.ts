import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { COILEMUR } from "./coilemur";
import { DUSKVEIL } from "./duskveil";
import { MYSTOWL } from "./mystowl";
import { TERRADON } from "./terradon";
import { LUMOTH } from "./lumoth";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Abyssal Expedition, drawn anew for 2.0: one deep-sea crew, a job each. */
export const ABYSSAL_EXPEDITION: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-abyssal-expedition": AURALYNX,
  "cindrake-abyssal-expedition": CINDRAKE,
  "coilemur-abyssal-expedition": COILEMUR,
  "duskveil-abyssal-expedition": DUSKVEIL,
  "mystowl-abyssal-expedition": MYSTOWL,
  "terradon-abyssal-expedition": TERRADON,
  "lumoth-abyssal-expedition": LUMOTH,
  "tidefin-abyssal-expedition": TIDEFIN,
  "voltkit-abyssal-expedition": VOLTKIT,
};
