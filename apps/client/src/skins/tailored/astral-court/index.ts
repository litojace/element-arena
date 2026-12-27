import type { TailoredCostume } from "../types";
import { ASTRABUN } from "./astrabun";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { COILEMUR } from "./coilemur";
import { DUSKVEIL } from "./duskveil";
import { GLACELLE } from "./glacelle";
import { HALCYRA } from "./halcyra";
import { LUMOTH } from "./lumoth";
import { MOSSLOTH } from "./mossloth";
import { MYSTOWL } from "./mystowl";
import { PANGROVE } from "./pangrove";
import { PYRANDA } from "./pyranda";
import { SHADOPUS } from "./shadopus";
import { SUNBARA } from "./sunbara";
import { TERRADON } from "./terradon";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";
import { WOMBOLDER } from "./wombolder";

const COSTUMES: Readonly<Record<string, TailoredCostume>> = {
  "astrabun-astral-court": ASTRABUN,
  "auralynx-astral-court": AURALYNX,
  "cindrake-astral-court": CINDRAKE,
  "coilemur-astral-court": COILEMUR,
  "duskveil-astral-court": DUSKVEIL,
  "glacelle-astral-court": GLACELLE,
  "halcyra-astral-court": HALCYRA,
  "lumoth-astral-court": LUMOTH,
  "mossloth-astral-court": MOSSLOTH,
  "mystowl-astral-court": MYSTOWL,
  "pangrove-astral-court": PANGROVE,
  "pyranda-astral-court": PYRANDA,
  "shadopus-astral-court": SHADOPUS,
  "sunbara-astral-court": SUNBARA,
  "terradon-astral-court": TERRADON,
  "tidefin-astral-court": TIDEFIN,
  "voltkit-astral-court": VOLTKIT,
  "wombolder-astral-court": WOMBOLDER,
};

/**
 * The Astral Court, drawn anew for 2.0: one velvet garment and a diadem each.
 * Every one is the whole look: the star print it had before stays off.
 */
export const ASTRAL_COURT: Readonly<Record<string, TailoredCostume>> =
  Object.fromEntries(
    Object.entries(COSTUMES).map(([skin, costume]) => [
      skin,
      { ...costume, whole: true },
    ]),
  );
