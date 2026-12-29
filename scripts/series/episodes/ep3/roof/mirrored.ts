/** A set upside down below its floor: what a wet roof or black ice mirrors. */
import type { Corners, RoomLight, Surface } from "../../ep2/kitchen/surfaces";
import type { Piece } from "./pieces";

/** Below the floor, upside down: what the wet roof mirrors. */
export type Seen = Surface & Pick<Piece, "foot">;
export const mirrored = (it: Seen): Seen => ({
  ...it,
  corners: it.corners.map((p) => ({
    ...p,
    up: 2 * (it.foot ?? 0) - p.up,
  })) as unknown as Corners,
});
export const mirroredLight = (it: RoomLight): RoomLight => ({
  ...it,
  lights: it.lights.map((l) => ({ ...l, at: { ...l.at, up: -l.at.up } })),
});
