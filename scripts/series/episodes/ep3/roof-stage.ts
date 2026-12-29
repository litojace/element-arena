/**
 * The roof with the cast on it, one picture at a time: every still and moving
 * shot of episode 3 is drawn here.
 */
import type { CharacterId } from "@arena/shared";
import { FRAME } from "../../engine/camera";
import type { FaceTable } from "../../engine/faces";
import { loadFonts, type FontUrls } from "../../engine/fonts";
import { createLighting } from "../../engine/light";
import { newCanvas } from "../../engine/paint";
import type { Lens, Place } from "../ep2/kitchen/lens";
import type { Lit } from "../ep2/kitchen/surfaces";
import { boxAlone } from "../ep2/cast/box-alone";
import { BOX_SHADOW } from "../ep2/cast/held-box";
import { createRoofActors, type Actor } from "./cast/roof-actors";
import { drawRain } from "./roof/rain";
import { createRoof } from "./roof/roof";
import { nearOf, type RoofState } from "./roof/pieces";
import { shadowUnder, type Thing } from "./roof/placed-art";

export interface Shown {
  lens: Lens;
  state: RoofState;
  actors: readonly Actor[];
  things?: readonly Thing[];
  /** Where the box stands, if nobody has it. */
  box?: Place;
  /** Light that comes from things. */
  lights?: readonly Lit[];
}
/** A moment in the rain; any will do. */
const RAIN_FROM = 3.2;

export async function createRoofStage(
  fonts: FontUrls,
  cast: readonly CharacterId[],
  faces?: FaceTable,
) {
  await loadFonts(fonts);
  const actors = await createRoofActors(cast, faces),
    roof = createRoof(),
    lighting = createLighting();
  const standingBox =
    (at: Place): Thing =>
    (lens) => [
      shadowUnder(lens, at, BOX_SHADOW),
      ...boxAlone(actors.box, at)
        .surfaces(lens)
        .map((it) => ({ ...it, near: nearOf(lens, at.x, at.y) })),
    ];
  return {
    actors,
    /** `since` seconds after the cast last settled. */
    picture(
      { lens, state, actors: seen, things = [], lights = [], box }: Shown,
      since = 0,
    ) {
      const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
        { on, carried } = actors.stand(seen, since);
      roof.draw(c, lighting, lens, state, {
        on: [on, ...things, ...(box ? [standingBox(box)] : [])].flatMap((it) =>
          it(lens),
        ),
        carried: [...carried, ...lights],
      });
      drawRain(c, lens, RAIN_FROM + since, state.night.rain);
      return { canvas, c };
    },
  };
}
