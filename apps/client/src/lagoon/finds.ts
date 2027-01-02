/**
 * What lies on the lagoon's sand hills (hills.ts), modeled in Blender under
 * the arena's own sun: drawn from its one picture (find-rooms.ts) while the
 * hills are painted into their atlas.
 */
import { modeledPictures } from "../courts/modeled-pictures";
import type { Ctx } from "../raid-map-atlas";
import {
  FIND_DENSITY,
  FIND_ROOMS,
  FINDS,
  FINDS_PICTURE,
  type FindName,
} from "./find-rooms";

const OWNER = "lagoon hills";
/** Whether the picture is here to draw from, or failed (the hills then lie
 * bare). Asks for it if it isn't. */
export const findsReady = () => modeledPictures.ready([FINDS_PICTURE], OWNER);
/** The hills are painted: its memory goes back. */
export const dropFinds = () => modeledPictures.drop([FINDS_PICTURE], OWNER);

/** Draw one with its foot at a point. */
export function drawFind(c: Ctx, name: FindName, [x, y]: [number, number]) {
  const room = FIND_ROOMS[name],
    [footX, footY] = FINDS[name].foot,
    k = FIND_DENSITY;
  modeledPictures.draw(
    c,
    FINDS_PICTURE,
    { x: x - footX, y: y - footY, w: room.w, h: room.h },
    { from: { x: room.x * k, y: 0, w: room.w * k, h: room.h * k } },
  );
}
