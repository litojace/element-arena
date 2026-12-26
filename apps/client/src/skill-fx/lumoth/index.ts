import type { ChampionFx } from "../move";
import { eyespotFlash } from "./eyespot-flash";
import { glint } from "./glint";
import { kindle } from "./kindle";
import { wingDust } from "./wing-dust";

/** Lumoth's basic attack and skills, a file each. */
export const lumothFx: ChampionFx = {
  glint,
  "wing-dust": wingDust,
  "eyespot-flash": eyespotFlash,
  kindle,
};
