import type { CourtArt } from "./types";
import type { CourtId } from "../arena-courts";
import { BAMBOO_DOJO } from "./bamboo-dojo";
import { LILY_MARSH } from "./lily-marsh";
import { SWEET_KITCHEN } from "./sweet-kitchen";
import { TOY_BOX } from "./toy-box";
import { CRYSTAL_HOLLOW } from "./crystal-hollow";
import { NEON_ROOFTOP } from "./neon-rooftop";
import { FROSTBITE_LAKE } from "./frostbite-lake";
import { SANDSTORM_CANYON } from "./sandstorm-canyon";

/** Each PvP court's pictures, by court id (the ids are the old courts' names). */
export const COURT_ART: Record<CourtId, CourtArt> = {
  classic: BAMBOO_DOJO,
  "tide-pools": LILY_MARSH,
  "ember-forge": SWEET_KITCHEN,
  "shifting-ruins": TOY_BOX,
  "crystal-hollow": CRYSTAL_HOLLOW,
  "neon-rooftop": NEON_ROOFTOP,
  "frostbite-lake": FROSTBITE_LAKE,
  "sandstorm-canyon": SANDSTORM_CANYON,
};
