import type { CourtArt } from "./types";
import { BAMBOO_DOJO } from "./bamboo-dojo";
import { LILY_MARSH } from "./lily-marsh";
import { SWEET_KITCHEN } from "./sweet-kitchen";
import { TOY_BOX } from "./toy-box";

/** Each court's pictures (a court not painted yet still uses arena-courts.ts). */
export const COURT_ART: Partial<Record<string, CourtArt>> = {
  classic: BAMBOO_DOJO,
  ...(LILY_MARSH && { "tide-pools": LILY_MARSH }),
  ...(SWEET_KITCHEN && { "ember-forge": SWEET_KITCHEN }),
  ...(TOY_BOX && { "shifting-ruins": TOY_BOX }),
};
