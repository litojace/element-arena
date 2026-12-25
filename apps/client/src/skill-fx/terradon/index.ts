import type { ChampionFx } from "../move";
import { aftershock } from "./aftershock";
import { boulderSwipe } from "./boulder-swipe";
import { shellRicochet } from "./shell-ricochet";
import { shellUp } from "./shell-up";

/** Terradon's basic attack and skills, a file each. */
export const terradonFx: ChampionFx = {
  "boulder-swipe": boulderSwipe,
  "shell-ricochet": shellRicochet,
  "shell-up": shellUp,
  aftershock,
};
