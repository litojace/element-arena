import type { ChampionFx } from "../move";
import { cinderSnap } from "./cinder-snap";
import { crestFlare } from "./crest-flare";
import { heatCracks } from "./heat-cracks";
import { magmaLeap } from "./magma-leap";

/** Cindrake's basic attack and skills, a file each. */
export const cindrakeFx: ChampionFx = {
  "cinder-snap": cinderSnap,
  "crest-flare": crestFlare,
  "magma-leap": magmaLeap,
  "heat-cracks": heatCracks,
};
