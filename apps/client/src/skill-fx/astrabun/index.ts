import type { ChampionFx } from "../move";
import { malletBop } from "./mallet-bop";
import { mochiPound } from "./mochi-pound";
import { moonHop } from "./moon-hop";
import { stickyMochi } from "./sticky-mochi";

/** Astrabun: a wooden mallet, rice dough and the ground of the moon. */
export const astrabunFx: ChampionFx = {
  "mallet-bop": malletBop,
  "moon-hop": moonHop,
  "mochi-pound": mochiPound,
  "sticky-mochi": stickyMochi,
};
