/**
 * Toy Box: a child's playroom, its felt play rug the floor of the fight. The
 * toy box in the middle rises and sinks. Modeled in Blender (scripts/
 * court-blender/shifting_ruins, by the court's id); this places its pictures.
 */
import { modeledCourt } from "./modeled-court";
import cover from "./painted/shifting-ruins-cover.json";

export const TOY_BOX = modeledCourt("shifting-ruins", cover, {
  ground: "#d3cbb9",
  wall: "#7d8fa6",
  cover: "#d9694f",
  coverEdge: "#4a3324",
});
