import type { ChampionFx } from "../move";
import { lazySwap } from "./lazy-swap";
import { seedSpit } from "./seed-spit";
import { seedling } from "./seedling";
import { slothTime } from "./sloth-time";

/** Mossloth's basic attack and skills, a file each. */
export const mosslothFx: ChampionFx = {
  "seed-spit": seedSpit,
  seedling,
  "sloth-time": slothTime,
  "lazy-swap": lazySwap,
};
