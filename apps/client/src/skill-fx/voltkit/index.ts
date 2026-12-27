import type { ChampionFx } from "../move";
import { lightningRod } from "./lightning-rod";
import { sparkDart } from "./spark-dart";
import { staticGlide } from "./static-glide";
import { staticLance } from "./static-lance";

/** Voltkit's basic attack and skills, a file each. */
export const voltkitFx: ChampionFx = {
  "spark-dart": sparkDart,
  "static-lance": staticLance,
  "lightning-rod": lightningRod,
  "static-glide": staticGlide,
};
