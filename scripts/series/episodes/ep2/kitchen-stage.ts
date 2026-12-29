/**
 * The kitchen with the cast in it, one picture at a time: every still, sheet
 * and moving shot of episode 2 inside the kitchen is drawn here.
 */
import type { CharacterId } from "@arena/shared";
import { FRAME } from "../../engine/camera";
import type { FaceTable } from "../../engine/faces";
import { loadFonts, type FontUrls } from "../../engine/fonts";
import { createLighting } from "../../engine/light";
import { newCanvas } from "../../engine/paint";
import { createActors, type Actor } from "./cast/actors";
import { drawGlows, roomLight, type Evening } from "./kitchen/evening";
import type { Lens } from "./kitchen/lens";
import { paintKitchen, type Covers, type InRoom } from "./kitchen/room";
import { createSurfaces } from "./kitchen/surfaces";
import { once } from "./once";

export interface Shown {
  lens: Lens;
  /** How far its door stands open, 0 (shut) to 1. */
  ovenOpen: number;
  evening: Evening;
  actors: readonly Actor[];
  /** The box, where nobody holds it. */
  things?: readonly InRoom[];
  /** What covers the floor and the bench: flour, and what is pressed in it. */
  covers?: Covers;
}
/** The empty room and what lights it: one for every shot of a page. */
const theRoom = once(async () => ({
  kitchen: await paintKitchen(),
  surfaces: createSurfaces(),
  lighting: createLighting(),
}));
export async function createKitchenStage(
  fonts: FontUrls,
  cast: readonly CharacterId[],
  faces?: FaceTable,
) {
  await loadFonts(fonts);
  const actors = await createActors(cast, faces),
    { kitchen, surfaces, lighting } = await theRoom();
  return {
    actors,
    /** `since` seconds after the cast last settled. */
    picture(
      { lens, ovenOpen, evening, actors: seen, things = [], covers }: Shown,
      since = 0,
    ) {
      const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
        inRoom = [...things, ...actors.stand(seen, since)];
      surfaces.lay(
        c,
        lens,
        kitchen.surfaces(lens, { ovenOpen, evening, covers, cast: inRoom }),
        roomLight(
          evening,
          inRoom.flatMap(({ lights }) => lights),
        ),
      );
      drawGlows(c, lighting, lens, evening);
      return { canvas, c };
    },
  };
}
