import type { TailoredCostume } from "../types";
import { ASTRABUN } from "./astrabun";
import { AURALYNX } from "./auralynx";
import { COILEMUR } from "./coilemur";
import { PAPER_LANTERN } from "./duskveil/paper";
import { PUMPKIN_LANTERN } from "./duskveil/pumpkin";
import { HALCYRA } from "./halcyra";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { PANGROVE } from "./pangrove";
import { PYRANDA } from "./pyranda";
import { SHADOPUS } from "./shadopus";
import { SUNBARA } from "./sunbara";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** The festival set's Rares, drawn anew for 2.0: one garment, one accessory. */
export const RARE_FESTIVAL: Readonly<Record<string, TailoredCostume>> = {
  "astrabun-mochi-maker": ASTRABUN,
  "auralynx-jade-temple": AURALYNX,
  "coilemur-firecracker": COILEMUR,
  "duskveil-paper-lantern": PAPER_LANTERN,
  "duskveil-pumpkin-lantern": PUMPKIN_LANTERN,
  "halcyra-fletcher": HALCYRA,
  "lumoth-paper-lantern": LUMOTH,
  "mystowl-scholar": MYSTOWL,
  "pangrove-lantern-night": PANGROVE,
  "pyranda-street-vendor": PYRANDA,
  "shadopus-masquerade": SHADOPUS,
  "sunbara-bathhouse": SUNBARA,
  "tidefin-corsair": TIDEFIN,
  "voltkit-kite-runner": VOLTKIT,
};
