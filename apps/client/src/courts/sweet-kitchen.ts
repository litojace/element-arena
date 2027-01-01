/**
 * Sweet Kitchen: a marble counter in a sunny kitchen, cakes and a mixing bowl
 * for cover, four gas burners let into the stone. Modeled in Blender
 * (scripts/court-blender/ember_forge; its id is the court's old name); this
 * places its pictures.
 */
import { modeledCourt } from "./modeled-court";
import cover from "./painted/ember-forge-cover.json";

export const SWEET_KITCHEN = modeledCourt("ember-forge", cover, {
  ground: "#e6ddd2",
  wall: "#a9d6c8",
  cover: "#f0c9a0",
  coverEdge: "#8a5a4c",
});
