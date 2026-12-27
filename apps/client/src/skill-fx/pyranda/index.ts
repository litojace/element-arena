import type { ChampionFx } from "../move";
import { chestnutMortar } from "./chestnut-mortar";
import { emberCurtain } from "./ember-curtain";
import { emberLob } from "./ember-lob";
import { hotCoals } from "./hot-coals";

/** Pyranda's basic attack and skills, a file each. */
export const pyrandaFx: ChampionFx = {
  "ember-lob": emberLob,
  "chestnut-mortar": chestnutMortar,
  "hot-coals": hotCoals,
  "ember-curtain": emberCurtain,
};
