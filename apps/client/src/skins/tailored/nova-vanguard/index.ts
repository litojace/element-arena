import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { LUMOTH } from "./lumoth";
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
import { MYSTOWL } from "./mystowl";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Nova Vanguard: one crew, eighteen jobs. */
export const NOVA_VANGUARD: Readonly<Record<string, TailoredCostume>> = {
  "voltkit-nova-vanguard": VOLTKIT,
  "cindrake-nova-vanguard": CINDRAKE,
  "tidefin-nova-vanguard": TIDEFIN,
  "auralynx-nova-vanguard": AURALYNX,
  "lumoth-nova-vanguard": LUMOTH,
  "mystowl-nova-vanguard": MYSTOWL,
  "terradon-nova-vanguard": TERRADON,
  "duskveil-nova-vanguard": DUSKVEIL,
  "coilemur-nova-vanguard": COILEMUR,
  "pyranda-nova-vanguard": PYRANDA,
  "glacelle-nova-vanguard": GLACELLE,
  "halcyra-nova-vanguard": HALCYRA,
  "sunbara-nova-vanguard": SUNBARA,
  "astrabun-nova-vanguard": ASTRABUN,
  "wombolder-nova-vanguard": WOMBOLDER,
  "shadopus-nova-vanguard": SHADOPUS,
  "pangrove-nova-vanguard": PANGROVE,
  "mossloth-nova-vanguard": MOSSLOTH,
};
