/**
 * Bamboo Dojo: a cedar deck before a training hall, in a raked garden with the
 * bamboo grove all round. Modeled in Blender (scripts/court-blender/classic);
 * this places its pictures.
 */
import { modeledCourt } from "./modeled-court";
import cover from "./painted/classic-cover.json";

export const BAMBOO_DOJO = modeledCourt("classic", cover, {
  ground: "#c59a6b",
  wall: "#5f7a3c",
  cover: "#8d9088",
  coverEdge: "#3b2a24",
});
