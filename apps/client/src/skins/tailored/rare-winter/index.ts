import type { TailoredCostume } from "../types";
import { CINDRAKE } from "./cindrake";
import { COILEMUR } from "./coilemur";
import { GLACELLE } from "./glacelle";
import { HALCYRA } from "./halcyra";
import { MOSSLOTH } from "./mossloth";
import { SUNBARA } from "./sunbara";
import { TERRADON } from "./terradon";
import { VOLTKIT } from "./voltkit";
import { WOMBOLDER } from "./wombolder";

/** The winter set's Rares, drawn anew for 2.0: one garment, one accessory. */
export const RARE_WINTER: Readonly<Record<string, TailoredCostume>> = {
  "cindrake-blue-flame": CINDRAKE,
  "coilemur-frost-fuse": COILEMUR,
  "glacelle-snow-globe": GLACELLE,
  "halcyra-winter-plume": HALCYRA,
  "mossloth-cozy-knit": MOSSLOTH,
  "sunbara-snow-day": SUNBARA,
  "terradon-snowball": TERRADON,
  "voltkit-snowcap": VOLTKIT,
  "wombolder-snowplough": WOMBOLDER,
};
