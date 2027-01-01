/**
 * Sandstorm Canyon: pale sand between red cliffs, with an old clay village on
 * the ledge behind. Modeled in Blender (scripts/court-blender/
 * sandstorm_canyon); this places its pictures.
 */
import { modeledCourt } from "./modeled-court";
import cover from "./painted/sandstorm-canyon-cover.json";

export const SANDSTORM_CANYON = modeledCourt("sandstorm-canyon", cover, {
  ground: "#d9ab7d",
  wall: "#a9563c",
  cover: "#b5613f",
  coverEdge: "#4a2230",
});
