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

/** Sky Pirates: one airship, eighteen jobs aboard. */
export const SKY_PIRATES: Readonly<Record<string, TailoredCostume>> = {
  "voltkit-sky-pirates": VOLTKIT,
  "cindrake-sky-pirates": CINDRAKE,
  "tidefin-sky-pirates": TIDEFIN,
  "auralynx-sky-pirates": AURALYNX,
  "lumoth-sky-pirates": LUMOTH,
  "mystowl-sky-pirates": MYSTOWL,
  "terradon-sky-pirates": TERRADON,
  "duskveil-sky-pirates": DUSKVEIL,
  "coilemur-sky-pirates": COILEMUR,
  "pyranda-sky-pirates": PYRANDA,
  "glacelle-sky-pirates": GLACELLE,
  "halcyra-sky-pirates": HALCYRA,
  "sunbara-sky-pirates": SUNBARA,
  "astrabun-sky-pirates": ASTRABUN,
  "wombolder-sky-pirates": WOMBOLDER,
  "shadopus-sky-pirates": SHADOPUS,
  "pangrove-sky-pirates": PANGROVE,
  "mossloth-sky-pirates": MOSSLOTH,
};
