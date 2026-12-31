import type { TailoredCostume } from "../types";
import { CINDRAKE } from "./cindrake";
import { TIDEFIN } from "./tidefin";
import { AURALYNX } from "./auralynx";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { TERRADON } from "./terradon";
import { DUSKVEIL } from "./duskveil";
import { COILEMUR } from "./coilemur";
import { GLACELLE } from "./glacelle";
import { HALCYRA } from "./halcyra";
import { PYRANDA } from "./pyranda";
import { SUNBARA } from "./sunbara";
import { ASTRABUN } from "./astrabun";
import { WOMBOLDER } from "./wombolder";
import { SHADOPUS } from "./shadopus";
import { PANGROVE } from "./pangrove";
import { MOSSLOTH } from "./mossloth";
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
  "pyranda-grand-prix": PYRANDA,
  "glacelle-grand-prix": GLACELLE,
  "halcyra-grand-prix": HALCYRA,
  "sunbara-grand-prix": SUNBARA,
  "astrabun-grand-prix": ASTRABUN,
  "wombolder-grand-prix": WOMBOLDER,
  "shadopus-grand-prix": SHADOPUS,
  "pangrove-grand-prix": PANGROVE,
  "mossloth-grand-prix": MOSSLOTH,
};
