// What lies on the lagoon's sand hills, as numbers for Blender: the game's own
// list of finds (lagoon/find-rooms.ts), side by side on a strip of sand, rendered
// once with nothing on it and once with them, and cut by finds_cut.py.
import {
  FIND_DENSITY,
  FIND_ROOMS,
  FIND_TALL,
  FINDS,
  FINDS_MODEL,
  FINDS_PICTURE,
  type FindName,
} from "../../apps/client/src/lagoon/find-rooms";
import type { ModelLayout, Spot, Window } from "./windows";

export interface FindsModel extends ModelLayout {
  /** Where each find's foot stands on the strip (world px), by its name. */
  finds: Record<string, Spot>;
  picture: string;
  /** Picture px to a world px. */
  density: number;
  /** Where one find's room ends and the next begins. */
  edges: number[];
}
export function findsModelOf(): FindsModel {
  const names = Object.keys(FINDS) as FindName[];
  const last = FIND_ROOMS[names.at(-1)!],
    strip: Window = [0, last.x + last.w, 0, FIND_TALL];
  return {
    folder: FINDS_MODEL.replaceAll("-", "_"),
    cover: [],
    hazards: [],
    windows: { bare: strip, finds: strip },
    cut: "finds_cut.py",
    picture: FINDS_PICTURE,
    finds: Object.fromEntries(
      names.map((name) => {
        const [x, y] = FINDS[name].foot;
        return [name, { x: FIND_ROOMS[name].x + x, y }];
      }),
    ),
    density: FIND_DENSITY,
    edges: names.map((name) => FIND_ROOMS[name].x),
  };
}
