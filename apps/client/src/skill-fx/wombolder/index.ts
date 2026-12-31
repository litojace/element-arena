import type { ChampionFx } from "../move";
import { burrowRush } from "./burrow-rush";
import { bushBoomerang } from "./bush-boomerang";
import { grudgeThump } from "./grudge-thump";
import { rumpBump } from "./rump-bump";

export const wombolderFx: ChampionFx = {
  "rump-bump": rumpBump,
  "burrow-rush": burrowRush,
  "bush-boomerang": bushBoomerang,
  "grudge-thump": grudgeThump,
};
