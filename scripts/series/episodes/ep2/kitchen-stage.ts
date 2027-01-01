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
import { breathes } from "../../props/fire/flames";
import { createActors, type Actor } from "./cast/actors";
import { drawGlows, roomLight, type Evening } from "./kitchen/evening";
import type { Lens } from "./kitchen/lens";
import {
  paintKitchen,
  type Covers,
  type InRoom,
  type SackState,
} from "./kitchen/room";
import { firesSeen } from "./kitchen/fires-seen";
import { overEachOther } from "./kitchen/over-each-other";
import { offTheirLines } from "./kitchen/off-their-lines";
import { shadowsSeen, type SeenShadow } from "./kitchen/shadows-seen";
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
  /** After the sack has burst: how much flour lies on whoever isn't white all
   *  over, 0 to 1. The sack is empty, and dust lies on what stands about. */
  dusted?: number;
  /** The sack, from the spark until it is empty. */
  sack?: SackState;
}
const underDust =
  (dusted: number) =>
  (it: Actor): Actor =>
    it.floured === 1 ? it : { dusted, ...it };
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
  /** Everybody and everything the shot has in the room, each with its shadow. */
  const inRoomOf = (
    { lens, actors: seen, things = [], dusted = 0 }: Shown,
    since: number,
  ) => [...things, ...actors.stand(seen.map(underDust(dusted)), since, lens)];
  /** All the pictures the room is laid from, the furthest first. */
  function laid(shown: Shown, since: number, t: number) {
    const { lens, evening: lit, actors: _, things: __, ...rest } = shown,
      { dusted = 0, ...room } = rest,
      evening = { ...lit, fire: lit.fire * breathes(t) },
      inRoom = inRoomOf(shown, since);
    return {
      ...{ evening, inRoom },
      pictures: kitchen.surfaces(lens, {
        ...{ ...room, evening, t, cast: inRoom },
        dusted: dusted > 0,
      }),
    };
  }
  return {
    actors,
    /** What lies over what in the picture (kitchen/over-each-other.ts). */
    overlaps: (shown: Shown, since = 0, t = 0) =>
      overEachOther(surfaces, shown.lens, laid(shown, since, t).pictures),
    /** Every fire that is held or thrown, and what lies over what there. */
    fires(shown: Shown, since = 0, t = 0) {
      const { pictures } = laid(shown, since, t),
        fires = firesSeen(shown.lens, pictures);
      return {
        fires,
        order: fires.length
          ? overEachOther(surfaces, shown.lens, pictures).order
          : [],
      };
    },
    /** How far the chip draws the empty room from where the lens has it. */
    offLines({ lens, actors: _, things: __, dusted = 0, ...room }: Shown) {
      return offTheirLines(
        surfaces,
        lens,
        kitchen.surfaces(lens, { ...room, dusted: dusted > 0 }),
      );
    },
    /** Every shadow in the picture, without painting that. */
    shadows(shown: Shown, since = 0): SeenShadow[] {
      const { lens } = shown;
      return inRoomOf(shown, since).flatMap((it) =>
        shadowsSeen(lens, it.whose ?? "a thing", kitchen.shadowsOf(lens, it)),
      );
    },
    /** `since` seconds after the cast last settled, `t` into the shot. */
    picture(shown: Shown, since = 0, t = 0) {
      const { lens, actors: seen } = shown,
        { canvas, c } = newCanvas(FRAME.width, FRAME.height),
        { evening, inRoom, pictures } = laid(shown, since, t);
      surfaces.lay(
        c,
        lens,
        pictures,
        roomLight(
          evening,
          inRoom.flatMap(({ lights }) => lights),
        ),
      );
      drawGlows(
        ...([c, lighting, lens, evening] as const),
        1 - Math.max(0, ...seen.map(({ inWhite = 0 }) => inWhite)),
        seen.map(({ at }) => at),
      );
      return { canvas, c };
    },
  };
}
