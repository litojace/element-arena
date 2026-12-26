import type { ChampionFx } from "../move";
import { scaleShrapnel } from "./scale-shrapnel";
import { scaleSwipe } from "./scale-swipe";
import { tongueGrapple } from "./tongue-grapple";
import { tunnel } from "./tunnel";

/** Pangrove's basic attack and skills, a file each. */
export const pangroveFx: ChampionFx = {
  "scale-swipe": scaleSwipe,
  "tongue-grapple": tongueGrapple,
  "scale-shrapnel": scaleShrapnel,
  tunnel,
};
