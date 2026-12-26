import type { TailoredCostume } from "../types";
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
import { VOLTKIT } from "./voltkit";

/** Cyber Mecha, drawn anew for 2.0: a toy robot each, and every one has a job. */
export const CYBER: Readonly<Record<string, TailoredCostume>> = {
  "voltkit-arc-unit": VOLTKIT,
  "cindrake-reactor": CINDRAKE,
  "tidefin-hydro-frame": TIDEFIN,
  "auralynx-prism-mech": AURALYNX,
  "lumoth-photon": LUMOTH,
  "mystowl-psi-core": MYSTOWL,
  "terradon-tank-mk2": TERRADON,
  "duskveil-phantom-os": DUSKVEIL,
  "coilemur-tesla-frame": COILEMUR,
  "pyranda-afterburner": PYRANDA,
  "glacelle-cryo-unit": GLACELLE,
  "halcyra-sniper-drone": HALCYRA,
  "sunbara-solar-mech": SUNBARA,
  "astrabun-warp-unit": ASTRABUN,
  "wombolder-bulldozer": WOMBOLDER,
  "shadopus-stealth-mk": SHADOPUS,
  "pangrove-scaleroller": PANGROVE,
  "mossloth-treehugger": MOSSLOTH,
};
