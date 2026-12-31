import type { TailoredCostume } from "../types";
import { ASTRABUN } from "./astrabun";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { GLACELLE } from "./glacelle";
import { LUMOTH } from "./lumoth";
import { MOSSLOTH } from "./mossloth";
import { MYSTOWL } from "./mystowl";
import { PANGROVE } from "./pangrove";
import { PYRANDA } from "./pyranda";
import { SHADOPUS } from "./shadopus";
import { TERRADON } from "./terradon";
import { TIDEFIN } from "./tidefin";
import { WOMBOLDER } from "./wombolder";

/** The garden's Rares, drawn anew for 2.0: one garment and one accessory each. */
export const RARE_GARDEN: Readonly<Record<string, TailoredCostume>> = {
  "cindrake-chili-pepper": CINDRAKE,
  "tidefin-koi-pond": TIDEFIN,
  "auralynx-cherry-blossom": AURALYNX,
  "lumoth-rosy-maple": LUMOTH,
  "mystowl-witchs-familiar": MYSTOWL,
  "terradon-bonsai": TERRADON,
  "pyranda-chestnut-grove": PYRANDA,
  "glacelle-water-lily": GLACELLE,
  "astrabun-clover": ASTRABUN,
  "wombolder-mushroom-hollow": WOMBOLDER,
  "shadopus-tide-pool": SHADOPUS,
  "pangrove-blossom": PANGROVE,
  "mossloth-acorn-nap": MOSSLOTH,
};
