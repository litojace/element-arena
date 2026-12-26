import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { COILEMUR } from "./coilemur";
import { DUSKVEIL } from "./duskveil";
import { GLACELLE } from "./glacelle";
import { HALCYRA } from "./halcyra";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { PYRANDA } from "./pyranda";
import { TERRADON } from "./terradon";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** Stars & Stripes, drawn anew for 2.0 (docs/stars-stripes-references.md). */
export const STARS_STRIPES: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-stars-stripes": AURALYNX,
  "cindrake-stars-stripes": CINDRAKE,
  "coilemur-stars-stripes": COILEMUR,
  "duskveil-stars-stripes": DUSKVEIL,
  "glacelle-stars-stripes": GLACELLE,
  "halcyra-stars-stripes": HALCYRA,
  "lumoth-stars-stripes": LUMOTH,
  "mystowl-stars-stripes": MYSTOWL,
  "pyranda-stars-stripes": PYRANDA,
  "terradon-stars-stripes": TERRADON,
  "tidefin-stars-stripes": TIDEFIN,
  "voltkit-stars-stripes": VOLTKIT,
};
