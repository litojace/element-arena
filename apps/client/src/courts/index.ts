import type { CourtArt } from "./types";
import { BAMBOO_DOJO } from "./bamboo-dojo";
import { LILY_MARSH } from "./lily-marsh";
import { SWEET_KITCHEN } from "./sweet-kitchen";
import { TOY_BOX } from "./toy-box";
import { CRYSTAL_HOLLOW } from "./crystal-hollow";

/** Each PvP court's pictures, by court id (the ids are the old courts' names). */
export const COURT_ART: Record<
  "classic" | "tide-pools" | "ember-forge" | "shifting-ruins" | "crystal-hollow",
  CourtArt
> = {
  classic: BAMBOO_DOJO,
  "tide-pools": LILY_MARSH,
  "ember-forge": SWEET_KITCHEN,
  "shifting-ruins": TOY_BOX,
  "crystal-hollow": CRYSTAL_HOLLOW,
};
