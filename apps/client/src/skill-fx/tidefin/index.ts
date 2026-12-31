import type { ChampionFx } from "../move";
import { gillSiphon } from "./gill-siphon";
import { riverDash } from "./river-dash";
import { tideDouble } from "./tide-double";
import { tideNeedle } from "./tide-needle";

/** Tidefin's basic attack and skills, a file each. */
export const tidefinFx: ChampionFx = {
  "tide-needle": tideNeedle,
  "gill-siphon": gillSiphon,
  "river-dash": riverDash,
  "tide-double": tideDouble,
};
