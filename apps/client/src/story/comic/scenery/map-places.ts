/**
 * Where each place stands on the comic's night map: where the world map the
 * player flies over has it (world/painted/world.json), laid in the frame.
 * paint/map-night.ts paints them, map-lights.ts boxes the moving lights.
 */
import world from "../../world/painted/world.json";
import { landOf } from "../../world/world-pictures";
import { FRAME } from "./vale-frame";

/** The map's box in the frame: whole in the narrowest panel, over the caption. */
const MAP = { x: FRAME.w / 2 - 960, y: 69, w: 1920, h: 737 };

export interface MapSpot {
  x: number;
  y: number;
}

const spot = (name: keyof typeof world.spots): MapSpot => {
  const [across, down] = world.spots[name];
  return { x: MAP.x + (across / 100) * MAP.w, y: MAP.y + (down / 100) * MAP.h };
};

export const MAP_START = spot("plaza");
/** The Spire's foot. */
export const MAP_SPIRE = spot("spire");
export const mapRegion = (order: Parameters<typeof landOf>[0]): MapSpot =>
  spot(landOf(order));
