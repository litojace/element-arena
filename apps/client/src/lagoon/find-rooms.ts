/**
 * What lies on the lagoon's sand hills, as sizes: the one list that both the
 * model (scripts/court-blender/lagoon_finds) and the game (finds.ts) read.
 * The finds stand side by side in one picture, each with the sand heaped at
 * its foot and its shadow.
 */
import type { Rect } from "@arena/shared";

/** A find's room in the picture, and where in it the thing stands (world px). */
export interface FindRoom {
  w: number;
  foot: readonly [x: number, y: number];
}
export const FINDS_MODEL = "lagoon-finds";
/** Named as one of the arena's own, to be fetched ahead with them
 * (courts/court-ahead.ts). */
export const FINDS_PICTURE = "raid-lagoon-finds";
/** Every find is as tall as this; the widths follow. */
export const FIND_TALL = 92;
/** Picture px to a world px: more than the atlas has (raid-tidewyrm-art.ts). */
export const FIND_DENSITY = 2;

/** From left to right in the picture. */
export const FINDS = {
  duneGrass: { w: 104, foot: [44, 66] },
  tuft: { w: 56, foot: [26, 62] },
  driftwood: { w: 100, foot: [48, 58] },
  float: { w: 56, foot: [26, 54] },
  sandcastle: { w: 100, foot: [44, 68] },
  bucket: { w: 80, foot: [40, 58] },
  scallop: { w: 76, foot: [34, 64] },
  starfish: { w: 68, foot: [30, 54] },
} as const satisfies Record<string, FindRoom>;
export type FindName = keyof typeof FINDS;

/** Where each one's room is in the strip (world px). */
export const FIND_ROOMS = (() => {
  let x = 0;
  const rooms = {} as Record<FindName, Rect>;
  for (const name of Object.keys(FINDS) as FindName[]) {
    const { w } = FINDS[name];
    rooms[name] = { x, y: 0, w, h: FIND_TALL };
    x += w;
  }
  return rooms;
})();
