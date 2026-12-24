import type { ChampionFx } from "../move";
import { facetGuard } from "./facet-guard";
import { prismJab } from "./prism-jab";
import { prismShot } from "./prism-shot";
import { shatterPaw } from "./shatter-paw";

/** Auralynx's basic attack and skills, a file each. */
export const auralynxFx: ChampionFx = {
  "prism-jab": prismJab,
  "prism-shot": prismShot,
  "shatter-paw": shatterPaw,
  "facet-guard": facetGuard,
};
