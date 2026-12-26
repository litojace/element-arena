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

/** Grand Prix (Epic): one race day, eighteen jobs at the track. */
export const GRAND_PRIX: Readonly<Record<string, TailoredCostume>> = {
  "voltkit-grand-prix": VOLTKIT,
  "cindrake-grand-prix": CINDRAKE,
  "tidefin-grand-prix": TIDEFIN,
  "auralynx-grand-prix": AURALYNX,
  "lumoth-grand-prix": LUMOTH,
  "mystowl-grand-prix": MYSTOWL,
  "terradon-grand-prix": TERRADON,
  "duskveil-grand-prix": DUSKVEIL,
  "coilemur-grand-prix": COILEMUR,
};
