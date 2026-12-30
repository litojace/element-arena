/** The roof from above, for the maps of who stands where (draw-ways.mts). */
import { footprint, round, type Ground } from "../../../continuity/maps/ground";
import {
  AIR_CONDITIONERS,
  ELEVATOR,
  HOUSE,
  HOUSE_DOOR,
  PARAPET,
  RAIL,
  ROOF,
  STAIRS,
  STAIRS_DOOR,
  TANK,
  VENT_PIPE,
} from "../roof-map";

const BRICK = "#d9a79a",
  METAL = "#cfd3dc",
  DOORWAY = "#4a3b52";
/** A door lies in its house's front, so thick on the map. */
const door = ({ x0, x1 }: { x0: number; x1: number }, front: number) =>
  footprint({ x0, x1, back: front - 0.1, front }, DOORWAY);

export const THE_ROOF: Ground = {
  view: { left: -9.8, right: 11, back: -4.6, front: 3.6 },
  floor: "#f3f0f7",
  drawn: [
    footprint(
      {
        ...{ x0: ROOF.x0, x1: ROOF.x1 },
        ...{ back: PARAPET.y - PARAPET.thick, front: PARAPET.y },
      },
      METAL,
    ),
    footprint(
      { ...RAIL, back: RAIL.y - RAIL.wide / 2, front: RAIL.y + RAIL.wide / 2 },
      METAL,
    ),
    ...[footprint(STAIRS, BRICK, "stairs"), door(STAIRS_DOOR, STAIRS.front)],
    footprint(ELEVATOR, "#cfe6f2", "elevator"),
    footprint(HOUSE, BRICK, "Coilemur's house"),
    door(HOUSE_DOOR, HOUSE.front),
    ...Object.values(AIR_CONDITIONERS).map((it) => footprint(it, METAL)),
    round(TANK, "#d8bfa0", "tank"),
    round(VENT_PIPE, METAL),
  ].join(""),
  colors: {
    ...{ mossloth: "#5f7a35", pyranda: "#96301a", voltkit: "#c08a00" },
    ...{ coilemur: "#6d6a86", box: "#6b4423" },
  },
};
