import type { ChampionFx } from "../move";
import { daybreak } from "./daybreak";
import { sunseed } from "./sunseed";
import { warmSpring } from "./warm-spring";
import { yuzuToss } from "./yuzu-toss";

/** Sunbara's basic attack and skills, a file each. */
export const sunbaraFx: ChampionFx = {
  sunseed,
  "yuzu-toss": yuzuToss,
  "warm-spring": warmSpring,
  daybreak,
};
