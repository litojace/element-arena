import type { ChampionFx } from "../move";
import { ghostfire } from "./ghostfire";
import { hauntedLantern } from "./haunted-lantern";
import { lanternWisp } from "./lantern-wisp";
import { paperBat } from "./paper-bat";
import { shadeCrawl } from "./shade-crawl";

/** Duskveil's basic attack and skills, a file each. */
export const duskveilFx: ChampionFx = {
  "lantern-wisp": lanternWisp,
  "shade-crawl": shadeCrawl,
  ghostfire,
  "haunted-lantern": hauntedLantern,
  // What the lantern shoots.
  "haunted-lantern-shot": paperBat,
};
