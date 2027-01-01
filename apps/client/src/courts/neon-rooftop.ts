/**
 * Neon Rooftop: a city roof on a wet night, neon signs over its parapet and
 * the city going off into the haze. Modeled in Blender (scripts/court-blender/
 * neon_rooftop); this places its pictures.
 */
import { modeledCourt } from "./modeled-court";
import cover from "./painted/neon-rooftop-cover.json";

export const NEON_ROOFTOP = modeledCourt("neon-rooftop", cover, {
  ground: "#7a7d99",
  wall: "#4b4668",
  cover: "#8b95bd",
  coverEdge: "#2b2c48",
});
