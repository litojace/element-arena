import type { ChampionFx } from "../move";
import { blackIce } from "./black-ice";
import { frostBloom } from "./frost-bloom";
import { frostBreath } from "./frost-breath";
import { rimeShard } from "./rime-shard";

/** Glacelle's basic attack and skills, a file each. */
export const glacelleFx: ChampionFx = {
  "rime-shard": rimeShard,
  "black-ice": blackIce,
  "frost-bloom": frostBloom,
  "frost-breath": frostBreath,
};
