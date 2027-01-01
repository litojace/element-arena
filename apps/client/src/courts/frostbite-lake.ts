/**
 * Frostbite Lake: a snowfield round a frozen lake on a clear winter morning,
 * under a dry-stone wall, pines and white peaks. Modeled in Blender
 * (scripts/court-blender/frostbite_lake); this places its pictures.
 */
import { modeledCourt } from "./modeled-court";
import cover from "./painted/frostbite-lake-cover.json";

export const FROSTBITE_LAKE = modeledCourt("frostbite-lake", cover, {
  ground: "#b4c2d8",
  wall: "#8b9dbd",
  cover: "#5ab2d4",
  coverEdge: "#2c3a58",
});
