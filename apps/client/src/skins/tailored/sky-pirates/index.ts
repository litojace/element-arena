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
};
