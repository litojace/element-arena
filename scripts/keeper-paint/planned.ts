/** Whether a planned place (`room-plans.ts`) really holds its Keeper. */
import {
  bodyBox,
  restRefusal,
} from "../../apps/client/src/story/den-keepers/rooms/fits";
import { reachRefusal } from "../../apps/client/src/story/den-keepers/rooms/reach";
import type {
  Box,
  RoomMap,
} from "../../apps/client/src/story/den-keepers/rooms/types";
import {
  nameOf,
  type BodyId,
} from "../../apps/client/src/story/den-keepers/who";
import type { Spot } from "./room-plans";

/** Where the feet of someone resting on the floor lane go. */
const LANE_Y = 488;

/** What a Keeper covers at a planned spot. Stops at one that can't hold it. */
export function placed(
  id: BodyId,
  room: RoomMap,
  [surface, x, height]: Spot,
): Box {
  const s = room.surfaces.find((s) => s.id === surface);
  if (!s) throw new Error(`${nameOf(id)}: no surface "${surface}"`);
  const y = height ?? (s.kind === "floor" ? LANE_Y : s.box[3]);
  const why = reachRefusal(id, room, s) ?? restRefusal(id, room, s, x, y);
  const box = bodyBox(id, s, x, y);
  const [x0, y0, x1, y1] = s.box;
  const out =
    ["air", "wall", "glass"].includes(s.kind) &&
    (box[0] < x0 || box[1] < y0 || box[2] > x1 || box[3] > y1);
  if (why || out)
    throw new Error(
      `${nameOf(id)} on "${surface}" at ${x}, ${y}: ${why ?? "over its edge"}`,
    );
  return box;
}
