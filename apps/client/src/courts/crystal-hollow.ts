/**
 * Crystal Hollow: a shelf of polished cave rock in a still underground lake,
 * with a great split geode on the ledge behind. Modeled in Blender
 * (scripts/court-blender/crystal_hollow); this places its pictures.
 */
import { modeledCourt } from "./modeled-court";
import cover from "./painted/crystal-hollow-cover.json";

export const CRYSTAL_HOLLOW = modeledCourt("crystal-hollow", cover, {
  ground: "#7c759d",
  wall: "#5a5376",
  cover: "#67608a",
  coverEdge: "#1f1930",
});
