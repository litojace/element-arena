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
import { PYRANDA } from "./pyranda";
import { GLACELLE } from "./glacelle";
import { HALCYRA } from "./halcyra";
import { SUNBARA } from "./sunbara";
import { ASTRABUN } from "./astrabun";
import { WOMBOLDER } from "./wombolder";
import { SHADOPUS } from "./shadopus";
import { PANGROVE } from "./pangrove";
import { MOSSLOTH } from "./mossloth";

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
  "pyranda-hero-squad": PYRANDA,
  "glacelle-hero-squad": GLACELLE,
  "halcyra-hero-squad": HALCYRA,
  "sunbara-hero-squad": SUNBARA,
  "astrabun-hero-squad": ASTRABUN,
  "wombolder-hero-squad": WOMBOLDER,
  "shadopus-hero-squad": SHADOPUS,
  "pangrove-hero-squad": PANGROVE,
  "mossloth-hero-squad": MOSSLOTH,
};
